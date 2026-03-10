import { NextRequest, NextResponse } from "next/server";
import { Webhooks } from "@octokit/webhooks";
import { App } from "octokit";
import connectToDatabase from "@/lib/mongoose";
import Repository from "@/models/Repository";
import RepoMapping from "@/models/RepoMapping";
import PullRequest from "@/models/PullRequest";

export async function POST(req: NextRequest) {
    try {
        const webhooks = new Webhooks({
            secret: process.env.GITHUB_WEBHOOK_SECRET!,
        });

        const payload = await req.text();
        const signature = req.headers.get("x-hub-signature-256") || "";
        const eventContext = req.headers.get("x-github-event") || "";

        const signatureIsValid = await webhooks.verify(payload, signature);
        if (!signatureIsValid) {
            console.error("Webhook signature verification failed.");
            return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
        }

        const parsedPayload = JSON.parse(payload);

        await connectToDatabase();

        console.log(`[GitHub Webhook] Received ${eventContext} event`);

        switch (eventContext) {
            case "pull_request":
                await handlePullRequestEvent(parsedPayload);
                break;
            case "push":
                await handlePushEvent(parsedPayload);
                break;
            case "issues":
                await handleIssuesEvent(parsedPayload);
                break;
            case "discussion":
                await handleDiscussionEvent(parsedPayload);
                break;
            case "repository":
            case "installation":
            case "installation_repositories":
                await handleSystemSyncEvent(eventContext, parsedPayload);
                break;
            default:
                console.log(`[GitHub Webhook] Ignored unhandled event: ${eventContext}`);
        }

        return NextResponse.json({ message: "Event received" }, { status: 200 });

    } catch (error) {
        console.error("Error processing webhook:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

// --- Event Handlers ---

async function getInstallationOctokit(installationId: number) {
    const app = new App({
        appId: process.env.GITHUB_APP_ID!,
        privateKey: process.env.GITHUB_PRIVATE_KEY!,
    });
    return await app.getInstallationOctokit(installationId);
}

async function handlePullRequestEvent(payload: any) {
    const { action, pull_request: pr, repository: repo, installation } = payload;

    if (!installation?.id) {
        console.error("[Pull Request] Missing installation ID in payload");
        return;
    }

    console.log(`[Pull Request] Action: ${action} on PR #${pr.number} in ${repo.full_name}`);

    // 1. Find the repository in our DB
    const dbRepo = await Repository.findOne({ fullName: repo.full_name, isMocked: false });
    if (!dbRepo) {
        console.log(`[Pull Request] Repo ${repo.full_name} not monitored by FluentDocs.`);
        return;
    }

    // 2. Sync Pull Request to DB
    await PullRequest.findOneAndUpdate(
        { repositoryId: dbRepo._id, vcsPrNumber: pr.number },
        {
            projectId: dbRepo.projectId,
            vcsPrId: pr.id.toString(),
            title: pr.title,
            description: pr.body || "",
            authorVcsLogin: pr.user.login,
            url: pr.html_url,
            baseBranch: pr.base.ref,
            headBranch: pr.head.ref,
            state: pr.merged ? "merged" : pr.state,
            isDraft: pr.draft,
            mergedAt: pr.merged_at ? new Date(pr.merged_at) : null,
        },
        { upsert: true, new: true }
    );

    // 3. Check for documentation impact on open/sync
    if (["opened", "synchronize", "reopened"].includes(action)) {
        const mapping = await RepoMapping.findOne({ codeRepoId: dbRepo._id });

        if (!mapping || !mapping.targetConfigs || mapping.targetConfigs.length === 0) {
            console.log(`[Pull Request] No mappings configured for ${repo.full_name}.`);
            return;
        }

        // Get the files changed in this PR
        const octokit = await getInstallationOctokit(installation.id);
        const diffFilesResult = await octokit.rest.pulls.listFiles({
            owner: repo.owner.login,
            repo: repo.name,
            pull_number: pr.number,
            per_page: 100
        });

        const changedFileNames = diffFilesResult.data.map(f => `/${f.filename}`);
        let hasImpact = false;
        let impactedPaths: string[] = [];

        // Check if any changed file falls under a watched path
        for (const config of mapping.targetConfigs) {
            for (const watchedPath of config.watchedPaths) {
                // E.g., if watchedPath is "/src/api", check if file starts with it
                const normalizedPath = watchedPath.startsWith('/') ? watchedPath : `/${watchedPath}`;
                if (changedFileNames.some(fileName => fileName.startsWith(normalizedPath))) {
                    hasImpact = true;
                    if (!impactedPaths.includes(normalizedPath)) {
                        impactedPaths.push(normalizedPath);
                    }
                }
            }
        }

        if (hasImpact) {
            console.log(`[Pull Request] Documentation impact detected for paths: ${impactedPaths.join(", ")}`);

            // Post a comment (or status check) back to GitHub
            // To prevent spamming on every commit (synchronize), we should ideally check if we already commented.
            // For MVP, we will post on "opened". For synchronize, we'd need more complex logic to update existing comments.
            if (action === "opened") {
                await octokit.rest.issues.createComment({
                    owner: repo.owner.login,
                    repo: repo.name,
                    issue_number: pr.number,
                    body: `👋 **FluentDocs Detected Documentation Impact**\n\nThis PR modifies code in watched paths (\`${impactedPaths.join("`, `")}\`). \n\nPlease ensure your documentation is updated to reflect these changes. FluentDocs will generate suggestions on the dashboard.`
                });
            }

            // TODO: Generate Draft/Suggestion here
        }
    }
}

async function handlePushEvent(payload: any) {
    const { ref, repository: repo } = payload;
    console.log(`[Push] Push to ${repo.full_name} on ref ${ref}`);

    // Track pushes to the default branch (e.g., merges that bypassed PRs)
    if (ref === `refs/heads/${repo.default_branch}`) {
        console.log(`[Push] Direct push or merge to default branch ${repo.default_branch}`);
        // TODO: Trigger a diff check against the previous commit to see if watchedPaths were modified.
    } else if (ref.startsWith("refs/tags/")) {
        console.log(`[Push] New tag created: ${ref}`);
        // TODO: If it's a major version tag (e.g., v2.0.0), trigger a "Migration Guide" suggestion.
    }
}

async function handleIssuesEvent(payload: any) {
    const { action, issue, repository: repo } = payload;
    console.log(`[Issues] Action: ${action} on issue #${issue.number} in ${repo.full_name}`);

    // If an issue is opened or reopened, we might want to flag it as a potential documentation gap
    // if it contains certain keywords (help, docs, confusing, how-to).
    if (["opened", "reopened"].includes(action)) {
        const title = issue.title.toLowerCase();
        const body = (issue.body || "").toLowerCase();

        const docKeywords = ["docs", "documentation", "how to", "confusing", "unclear", "help", "tutorial", "guide"];

        const isDocRelated = docKeywords.some(kw => title.includes(kw) || body.includes(kw));

        if (isDocRelated) {
            console.log(`[Issues] Issue #${issue.number} flagged as potential documentation gap.`);

            const dbRepo = await Repository.findOne({ fullName: repo.full_name, isMocked: false });
            if (dbRepo) {
                // Determine a fallback integrationId or handle differently since this is VCS, not a separate Integration
                // For MVP, we simply log it. A full implemention would create a SupportSignal record using a dummy/system Integration ID.
            }
        }
    }
}

async function handleDiscussionEvent(payload: any) {
    const { action, discussion, repository: repo } = payload;
    console.log(`[Discussion] Action: ${action} on discussion #${discussion.number} in ${repo.full_name}`);

    // Similar to Issues, Q&A discussions are prime candidates for generating FAQ or How-To documentation.
    if (action === "created" && discussion.category.name === "Q&A") {
        console.log(`[Discussion] Q&A Discussion #${discussion.number} flagged for FAQ generation.`);
    }
}

async function handleSystemSyncEvent(eventType: string, payload: any) {
    const { action } = payload;
    console.log(`[System Sync] ${eventType} action: ${action}`);

    // Handle App Suspension or Deletion
    if (eventType === "installation" && (action === "suspend" || action === "deleted")) {
        const installationId = payload.installation.id.toString();
        // We could flag the Organization as having its VCS disconnected
        // await Organization.findOneAndUpdate({ vcsInstallationId: installationId }, { vcsProvider: null });
        console.log(`[System Sync] Installation ${installationId} was ${action}.`);
    }

    // Handle Repository Renames or Archival
    if (eventType === "repository") {
        const repo = payload.repository;
        if (action === "renamed" || action === "archived" || action === "deleted") {
            const dbRepo = await Repository.findOne({ fullName: repo.full_name }); // May need to check previous name for 'renamed'
            if (dbRepo) {
                if (action === "deleted") {
                    await Repository.deleteOne({ _id: dbRepo._id });
                } else {
                    await Repository.updateOne(
                        { _id: dbRepo._id },
                        { fullName: repo.full_name, name: repo.name }
                    );
                }
            }
        }
    }
}
