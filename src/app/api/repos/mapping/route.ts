import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import Project from "@/models/Project";
import User from "@/models/User";
import Repository from "@/models/Repository";
import RepoMapping from "@/models/RepoMapping";
import { RepoConfig } from "@/components/onboarding/StepRepoMapping";

export async function POST(req: NextRequest) {
    try {
        // 1. Authenticate user
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const reposToMap: RepoConfig[] = body.repos || [];

        if (!reposToMap || reposToMap.length === 0) {
            return NextResponse.json({ message: "No repositories provided for mapping." }, { status: 400 });
        }

        // Only process selected ones just in case the frontend sends all
        const selectedRepos = reposToMap.filter(r => r.selected);

        await connectToDatabase();

        // 2. Find their organization and default project
        const dbUser = await User.findOne({ email: session.user.email });
        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const organization = await Organization.findOne({ ownerId: dbUser._id });
        if (!organization) {
            return NextResponse.json({ message: "Organization not found. Please install the GitHub App first." }, { status: 400 });
        }

        // For MVP, we assume one default project per org. Create it if it doesn't exist.
        let project = await Project.findOne({ organizationId: organization._id });
        if (!project) {
            project = await Project.create({
                organizationId: organization._id,
                name: `${organization.name} Default Project`,
                slug: `${organization.slug}-default`,
                description: "Auto-generated default project.",
            });
        }

        const projectId = project._id;

        // 3. Process each selected repository mapping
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
                        isMocked: false
                    }
                },
                { upsert: true, new: true }
            );

            // 3b. Process Target Configurations
            const targetConfigPayloads = [];

            for (const targetConfig of repoConfig.targetConfigs) {
                // If it's the SAME repo, we reuse the sourceRepo's Object ID. 
                // If DIFFERENT, we need to upsert that target repo too so we have its ID.
                let targetRepoId = sourceRepo._id;

                if (repoConfig.docsLocation === "different" && targetConfig.repoName !== repoConfig.name) {
                    // Note: We don't have the full GitHub ID for the target repo if the user just typed its name or selected it from a list.
                    // For a robust system, the UI should pass the actual target repo ID.
                    // For now, we will use the name as a pseudo-vcsId until the sync webhook catches it.
                    const targetRepoDoc = await Repository.findOneAndUpdate(
                        { projectId, fullName: targetConfig.repoName }, // Lookup by name since ID might be missing from UI selection
                        {
                            $set: {
                                name: targetConfig.repoName.split("/").pop() || targetConfig.repoName,
                                fullName: targetConfig.repoName,
                                isMocked: false
                            },
                            $setOnInsert: {
                                vcsId: `pending-${Date.now()}` // Temporary until webhook syncs it
                            }
                        },
                        { upsert: true, new: true }
                    );
                    targetRepoId = targetRepoDoc._id;
                }

                targetConfigPayloads.push({
                    docsRepoId: targetRepoId,
                    docsDirectory: targetConfig.docsDirectory || "",
                    docsBranch: targetConfig.docsBranch || "",
                });
            }

            // 3c. Upsert the RepoMapping
            await RepoMapping.findOneAndUpdate(
                { projectId, codeRepoId: sourceRepo._id },
                {
                    $set: {
                        sourceBranch: repoConfig.sourceBranch || "main",
                        docsLocation: repoConfig.docsLocation || "different",
                        targetConfigs: targetConfigPayloads
                    }
                },
                { upsert: true, new: true }
            );
        }

        // 4. Mark Onboarding as complete in the Project (Optional, but good practice)
        if (!project.onboardingCompletedAt) {
            project.onboardingCompletedAt = new Date();
            await project.save();
        }

        return NextResponse.json({ message: "Repositories mapped successfully." }, { status: 200 });

    } catch (error) {
        console.error("Error saving repository mappings:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
