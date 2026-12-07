import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import User from "@/models/User";
import Organization from "@/models/Organization";
import Project from "@/models/Project";
import Repository from "@/models/Repository";
import RepoMapping from "@/models/RepoMapping";

export async function GET(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await connectToDatabase();

        const dbUser = await User.findOne({ email: session.user.email });
        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const organization = await Organization.findOne({ ownerId: dbUser._id });
        if (!organization) {
            return NextResponse.json({ message: "Organization not found" }, { status: 404 });
        }

        const project = await Project.findOne({ organizationId: organization._id });
        if (!project) {
            return NextResponse.json({ message: "Project not found" }, { status: 404 });
        }

        return NextResponse.json(project.initialScanStatus || { status: "idle", progress: 0 }, { status: 200 });

    } catch (error) {
        console.error("Error fetching scan status:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

// Custom error type so we can distinguish "bad input/state" from "something
// broke" and return the right status code / message instead of a blanket 500.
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

// Statuses that indicate a scan is already underway. Used to avoid firing a
// second scan job on top of one that's still running.
const ACTIVE_SCAN_STATUSES = new Set(["pending", "running", "in_progress"]);

export async function POST(req: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        try {
            await connectToDatabase();
        } catch (dbConnErr) {
            console.error("Error connecting to database:", dbConnErr);
            return NextResponse.json({ message: "Could not connect to the database. Please try again shortly." }, { status: 503 });
        }

        let dbUser, organization, project, mapping, repositories;
        try {
            dbUser = await User.findOne({ email: session.user.email });
            if (!dbUser) {
                return NextResponse.json({ message: "User not found" }, { status: 404 });
            }

            organization = await Organization.findOne({ ownerId: dbUser._id });
            if (!organization || !organization.vcsInstallationId) {
                return NextResponse.json({ message: "Organization or Installation not found" }, { status: 400 });
            }

            project = await Project.findOne({ organizationId: organization._id });
            if (!project) {
                return NextResponse.json({ message: "Project not found" }, { status: 404 });
            }

            // Guard against double-triggering a scan that's already running.
            const currentStatus = project.initialScanStatus?.status;
            const stale = project.initialScanStatus?.startedAt &&
                (Date.now() - new Date(project.initialScanStatus.startedAt).getTime() > 30 * 60 * 1000); // 30 min
            if (currentStatus && ACTIVE_SCAN_STATUSES.has(currentStatus) && !stale) {
                return NextResponse.json({ message: "A scan is already in progress for this project." }, { status: 409 });
            }

            // Fetch RepoMapping config
            mapping = await RepoMapping.findOne({ projectId: project._id });
            if (!mapping) {
                return NextResponse.json({ message: "No repository mapping found to scan." }, { status: 400 });
            }

            // Fetch Repositories referenced
            repositories = await Repository.find({ projectId: project._id });
        } catch (lookupErr) {
            console.error("Error resolving user/organization/project/mapping:", lookupErr);
            return NextResponse.json({ message: "Failed to load project data for scanning." }, { status: 500 });
        }

        const repoMap = new Map(repositories.map(r => [r._id.toString(), r]));

        // Reconstruct mappings payload
        const mappingsPayload = [];
        for (const sc of mapping.sourceConfigs) {
            const sourceRepo = repoMap.get(sc.codeRepoId.toString());
            if (!sourceRepo) {
                console.warn(`[Scan] Skipping sourceConfig referencing missing repository: ${sc.codeRepoId}`);
                continue;
            }

            const targets = [];
            if (sc.docsLocation === "same") {
                targets.push({
                    docsRepoFullName: sourceRepo.fullName || sourceRepo.name,
                    watchedPaths: [sc.docsDirectory || ""],
                    docsRepoId: sourceRepo._id.toString(),
                });
            } else {
                for (const tc of mapping.targetConfigs) {
                    const targetRepoDoc = repoMap.get(tc.docsRepoId.toString());
                    if (targetRepoDoc) {
                        targets.push({
                            docsRepoFullName: targetRepoDoc.fullName,
                            watchedPaths: [tc.docsDirectory || ""],
                            docsRepoId: targetRepoDoc._id.toString(),
                        });
                    } else {
                        console.warn(`[Scan] Skipping targetConfig referencing missing repository: ${tc.docsRepoId}`);
                    }
                }
                if (targets.length === 0) {
                    console.warn(`[Scan] Source repo "${sourceRepo.fullName || sourceRepo.name}" expects docs in a different repo, but no target repo could be resolved. Skipping.`);
                    continue;
                }
            }

            mappingsPayload.push({
                codeRepoFullName: sourceRepo.fullName || sourceRepo.name,
                repositoryId: sourceRepo._id.toString(),
                excludedPaths: sc.excludedPaths || [],
                targetConfigs: targets,
            });
        }

        if (mappingsPayload.length === 0) {
            return NextResponse.json({ message: "No active code repositories found to scan." }, { status: 400 });
        }

        // Set initialScanStatus to pending/queued
        try {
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
            console.error("Error updating project scan status:", saveErr);
            return NextResponse.json({ message: "Failed to update project scan status." }, { status: 500 });
        }

        // Enqueue to QStash or fallback directly to receiver endpoint
        const scanPayload = {
            installationId: Number(organization.vcsInstallationId),
            projectId: project._id.toString(),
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
                console.log(`[QStash] Re-enqueueing scan job to: ${receiverUrl}`);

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
                        },
                        body: JSON.stringify(scanPayload),
                    });

                    if (!qstashRes.ok) {
                        const errText = await qstashRes.text().catch(() => "<unreadable response body>");
                        scanEnqueueError = `QStash publish failed (${qstashRes.status}): ${errText}`;
                        console.error(`[QStash] ${scanEnqueueError}`);
                    } else {
                        const qstashData = await qstashRes.json().catch(() => null);
                        console.log(`[QStash] Successfully re-enqueued. MessageId: ${qstashData?.messageId}`);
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
            fetchWithTimeout(receiverUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(scanPayload),
            }).catch(err => {
                console.error("[QStash] Direct scan call failed:", err);
            });
        }

        // If enqueueing failed outright, reflect that in the project's scan
        // status instead of leaving it stuck at "pending" forever, and tell
        // the caller it happened.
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
                    message: "Scan could not be started.",
                    scanError: scanEnqueueError,
                },
                { status: 502 }
            );
        }

        return NextResponse.json({ message: "Scan triggered successfully." }, { status: 200 });

    } catch (error) {
        console.error("Error triggering scan:", error);
        if (error instanceof HttpError) {
            return NextResponse.json({ message: error.message }, { status: error.status });
        }
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}