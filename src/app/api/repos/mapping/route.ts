import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import Project from "@/models/Project";
import User from "@/models/User";
import Repository from "@/models/Repository";
import RepoMapping from "@/models/RepoMapping";
import { RepoConfig, DocTargetConfig } from "@/components/onboarding/StepRepoMapping";

// Custom error type so we can distinguish "bad input" from "something broke"
// and return the right status code / message instead of a blanket 500.
class HttpError extends Error {
    status: number;
    constructor(message: string, status = 500) {
        super(message);
        this.status = status;
    }
}

// Wraps fetch with a timeout so a hanging external call (QStash, the scan
// receiver) can't hang this request indefinitely.
async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 10_000): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

export async function POST(req: NextRequest) {
    try {
        // 1. Authenticate user
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        // 1a. Parse + validate the request body explicitly. A malformed
        // body should be a 400, not fall through to a generic 500.
        let body: any;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 });
        }

        const reposToMap: RepoConfig[] = Array.isArray(body?.repos) ? body.repos : [];
        const targetConfigs: DocTargetConfig[] = Array.isArray(body?.targetConfigs) ? body.targetConfigs : [];

        if (reposToMap.length === 0) {
            return NextResponse.json({ message: "No repositories provided for mapping." }, { status: 400 });
        }

        const selectedRepos = reposToMap.filter(r => r.selected);
        if (selectedRepos.length === 0) {
            return NextResponse.json({ message: "No repositories were selected." }, { status: 400 });
        }

        // Validate each selected repo has the minimum fields we rely on later.
        for (const r of selectedRepos) {
            if (!r.id || !(r.name || r.fullName)) {
                return NextResponse.json(
                    { message: "Each selected repository must include an id and a name." },
                    { status: 400 }
                );
            }
            if (r.docsLocation === "different" && targetConfigs.length === 0) {
                return NextResponse.json(
                    { message: `Repository "${r.fullName || r.name}" is configured for docs in a different repo, but no targetConfigs were provided.` },
                    { status: 400 }
                );
            }
        }
        for (const t of targetConfigs) {
            if (!t.repoName) {
                return NextResponse.json({ message: "Each targetConfig must include a repoName." }, { status: 400 });
            }
        }

        try {
            await connectToDatabase();
        } catch (dbConnErr) {
            console.error("Error connecting to database:", dbConnErr);
            return NextResponse.json({ message: "Could not connect to the database. Please try again shortly." }, { status: 503 });
        }

        // 2. Find their organization and default project
        let dbUser, organization, project;
        try {
            dbUser = await User.findOne({ email: session.user.email });
            if (!dbUser) {
                return NextResponse.json({ message: "User not found" }, { status: 404 });
            }

            organization = await Organization.findOne({ ownerId: dbUser._id });
            if (!organization) {
                return NextResponse.json({ message: "Organization not found. Please install the GitHub App first." }, { status: 400 });
            }

            if (!organization.vcsInstallationId) {
                return NextResponse.json(
                    { message: "Organization is missing a GitHub App installation. Please reinstall the app." },
                    { status: 400 }
                );
            }

            // For MVP, we assume one default project per org. Create it if it doesn't exist.
            project = await Project.findOne({ organizationId: organization._id });
            if (!project) {
                project = await Project.create({
                    organizationId: organization._id,
                    name: `${organization.name} Default Project`,
                    slug: `${organization.slug}-default`,
                    description: "Auto-generated default project.",
                });
            }
        } catch (lookupErr) {
            console.error("Error resolving user/organization/project:", lookupErr);
            return NextResponse.json({ message: "Failed to resolve user, organization, or project." }, { status: 500 });
        }

        const projectId = project._id;

        // 3. Process each selected repository and prepare source configurations
        const codeRepoIds = [];
        const sourceConfigs = [];
        const mappingsPayload = [];
        const targetRepoDocsMap: { [key: string]: any } = {};

        try {
            // Pre-create target repository documents first if docsLocation === "different"
            for (const targetConfig of targetConfigs) {
                const targetRepoDoc = await Repository.findOneAndUpdate(
                    { projectId, fullName: targetConfig.repoName },
                    {
                        $set: {
                            name: targetConfig.repoName.split("/").pop() || targetConfig.repoName,
                            fullName: targetConfig.repoName,
                            vcsId: targetConfig.repoId || `pending-${Date.now()}`,
                            isMocked: false,
                        },
                    },
                    { upsert: true, returnDocument: "after" }
                );
                targetRepoDocsMap[targetConfig.repoName] = targetRepoDoc;
            }

            for (const repoConfig of selectedRepos) {
                // 3a. Upsert the Source Repository
                const sourceRepo = await Repository.findOneAndUpdate(
                    { projectId, vcsId: repoConfig.id },
                    {
                        $set: {
                            name: repoConfig.name,
                            fullName: repoConfig.fullName || repoConfig.name,
                            description: repoConfig.description,
                            language: repoConfig.language,
                            defaultBranch: repoConfig.defaultBranch || "main",
                            isMocked: false,
                        },
                    },
                    { upsert: true, returnDocument: "after" }
                );

                codeRepoIds.push(sourceRepo._id);
                sourceConfigs.push({
                    codeRepoId: sourceRepo._id,
                    sourceBranch: repoConfig.sourceBranch || "main",
                    excludedPaths: repoConfig.excludedPaths || [],
                    docsLocation: repoConfig.docsLocation || "same",
                    docsDirectory: repoConfig.docsLocation === "same" ? (repoConfig.docsDirectory || "") : undefined,
                });

                // Build target configurations for scanner payload
                const targets = [];
                if (repoConfig.docsLocation === "same") {
                    targets.push({
                        docsRepoFullName: repoConfig.fullName || repoConfig.name,
                        watchedPaths: [repoConfig.docsDirectory || ""],
                        docsRepoId: sourceRepo._id.toString(),
                    });
                } else {
                    for (const targetConfig of targetConfigs) {
                        const targetRepoDoc = targetRepoDocsMap[targetConfig.repoName];
                        if (targetRepoDoc) {
                            targets.push({
                                docsRepoFullName: targetConfig.repoName,
                                watchedPaths: [targetConfig.docsDirectory || ""],
                                docsRepoId: targetRepoDoc._id.toString(),
                            });
                        }
                    }
                    if (targets.length === 0) {
                        throw new HttpError(
                            `Repository "${repoConfig.fullName || repoConfig.name}" expects docs in a different repo, but no matching targetConfig was resolved.`,
                            400
                        );
                    }
                }

                mappingsPayload.push({
                    codeRepoFullName: sourceRepo.fullName || sourceRepo.name,
                    repositoryId: sourceRepo._id.toString(),
                    excludedPaths: repoConfig.excludedPaths || [],
                    targetConfigs: targets,
                });
            }
        } catch (repoErr) {
            console.error("Error upserting repositories:", repoErr);
            if (repoErr instanceof HttpError) {
                return NextResponse.json({ message: repoErr.message }, { status: repoErr.status });
            }
            return NextResponse.json({ message: "Failed to save repository records." }, { status: 500 });
        }

        // 3b. Process Target Configurations (Different Docs Repo) for Mongoose model
        const targetConfigPayloads = [];
        for (const targetConfig of targetConfigs) {
            const targetRepoDoc = targetRepoDocsMap[targetConfig.repoName];
            if (targetRepoDoc) {
                targetConfigPayloads.push({
                    docsRepoId: targetRepoDoc._id,
                    docsDirectory: targetConfig.docsDirectory || "",
                    docsBranch: targetConfig.docsBranch || "",
                });
            }
        }

        // 3c. Upsert the RepoMapping (Single consolidated document per project)
        // and initialize the scan status. Treated as one unit: if either
        // write fails, we bail out before attempting to enqueue a scan job
        // against a project whose mapping state we can't trust.
        try {
            await RepoMapping.findOneAndUpdate(
                { projectId },
                {
                    $set: {
                        codeRepoIds,
                        sourceConfigs,
                        targetConfigs: targetConfigPayloads,
                    },
                },
                { upsert: true, new: true }
            );

            // 4. Initialize initialScanStatus in Project document
            project.initialScanStatus = {
                status: "pending",
                progress: 0,
                phase: "queued",
                startedAt: null,
                completedAt: null,
                error: null,
            };
            await project.save();
        } catch (saveErr) {
            console.error("Error saving repo mapping or project scan status:", saveErr);
            return NextResponse.json({ message: "Failed to save repository mapping." }, { status: 500 });
        }

        // 5. Build and enqueue QStash webhook task.
        // Failures here should NOT make the whole request a 500 — the
        // mappings are already saved — but they must be surfaced (both in
        // the response and in the project's scan status) instead of being
        // silently swallowed.
        const scanPayload = {
            installationId: Number(organization.vcsInstallationId),
            projectId: projectId.toString(),
            mappings: mappingsPayload,
        };

        const qstashBaseUrl = process.env.QSTASH_URL;
        const receiverBaseUrl = process.env.QSTASH_RECEIVER_BASE_URL || process.env.NEXT_PUBLIC_ENGINE_URL || "http://localhost:3001";
        const receiverUrl = `${receiverBaseUrl}/scan/execute`;

        let scanEnqueueError: string | null = null;

        if (process.env.QSTASH_TOKEN) {
            if (!qstashBaseUrl) {
                scanEnqueueError = "QSTASH_TOKEN is set but QSTASH_URL is missing.";
                console.error(`[QStash] ${scanEnqueueError}`);
            } else {
                console.log(`[QStash] Enqueueing scan job to: ${receiverUrl}`);

                // Ensure the queue exists and has parallelism set to 2.
                // Non-fatal: log and continue even if this fails.
                try {
                    const queueRes = await fetchWithTimeout(`${qstashBaseUrl}/v2/queues`, {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            parallelism: 2,
                            queueName: "scan-jobs",
                        }),
                    });
                    if (!queueRes.ok) {
                        const queueErrText = await queueRes.text().catch(() => "<unreadable response body>");
                        console.warn(`[QStash] Warning: failed to configure queue parallelism: ${queueErrText}`);
                    }
                } catch (queueErr) {
                    console.error("[QStash] Error ensuring scan-jobs queue configuration:", queueErr);
                }

                try {
                    const qstashUrl = `${qstashBaseUrl}/v2/publish/${receiverUrl}`;
                    const qstashRes = await fetchWithTimeout(qstashUrl, {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${process.env.QSTASH_TOKEN}`,
                            "Upstash-Queue-Name": "scan-jobs",
                            "Content-Type": "application/json",
                            "Upstash-Retries": "1",                  // retry once, not the default 3
                            // "Upstash-Timeout": "1h",                // give it room to actually finish before QStash calls it a timeout
                            // "Upstash-Deduplication-Id": `scan-${project._id.toString()}`,
                            "Upstash-Failure-Callback": `${receiverBaseUrl}/scan/failure-callback`,
                            "Upstash-Failure-Callback-Retries": "2"
                        },
                        body: JSON.stringify(scanPayload),
                    });

                    if (!qstashRes.ok) {
                        const errText = await qstashRes.text().catch(() => "<unreadable response body>");
                        scanEnqueueError = `QStash publish failed (${qstashRes.status}): ${errText}`;
                        console.error(`[QStash] ${scanEnqueueError}`);
                    } else {
                        const qstashData = await qstashRes.json().catch(() => null);
                        console.log(`[QStash] Successfully enqueued. MessageId: ${qstashData?.messageId}`);
                    }
                } catch (publishErr: any) {
                    scanEnqueueError = publishErr?.name === "AbortError"
                        ? "QStash publish request timed out."
                        : `QStash publish request failed: ${publishErr?.message || publishErr}`;
                    console.error(`[QStash] ${scanEnqueueError}`);
                }
            }
        } else {
            console.log(`[QStash] QSTASH_TOKEN not found. Triggering scan directly in background: ${receiverUrl}`);
            // Intentionally fire-and-forget, but still logged on failure so
            // it isn't a silent no-op in dev/local environments.
            fetchWithTimeout(receiverUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(scanPayload),
            }).catch(err => {
                console.error("[QStash] Direct scan call failed:", err);
            });
        }

        // If enqueueing failed outright (as opposed to fire-and-forget mode),
        // reflect that in the project's scan status rather than leaving it
        // stuck at "pending" forever, and tell the caller it happened.
        if (scanEnqueueError) {
            try {
                project.initialScanStatus = {
                    ...project.initialScanStatus,
                    status: "error",
                    error: scanEnqueueError,
                };
                await project.save();
            } catch (statusSaveErr) {
                console.error("Error updating project scan status after enqueue failure:", statusSaveErr);
            }

            return NextResponse.json(
                {
                    message: "Repositories mapped successfully, but the initial scan could not be started.",
                    scanError: scanEnqueueError,
                },
                { status: 207 }
            );
        }

        return NextResponse.json({ message: "Repositories mapped successfully." }, { status: 200 });

    } catch (error) {
        console.error("Error saving repository mappings:", error);
        if (error instanceof HttpError) {
            return NextResponse.json({ message: error.message }, { status: error.status });
        }
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}