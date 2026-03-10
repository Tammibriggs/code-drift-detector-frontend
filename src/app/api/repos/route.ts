import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import { App } from "octokit";
import User from "@/models/User";

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get("q") || "";

        // 1. Authenticate user
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        await connectToDatabase();

        // 2. Find their organization to get the installation ID
        const dbUser = await User.findOne({ email: session.user.email });
        if (!dbUser) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }

        const organization = await Organization.findOne({ ownerId: dbUser._id });
        if (!organization || !organization.vcsInstallationId) {
            return NextResponse.json({ message: "No GitHub App installation found" }, { status: 400 });
        }

        // 3. Authenticate with GitHub as the App Installation
        const app = new App({
            appId: process.env.GITHUB_APP_ID!,
            privateKey: process.env.GITHUB_PRIVATE_KEY!,
        });

        const octokit = await app.getInstallationOctokit(Number(organization.vcsInstallationId));

        // 4. Fetch ALL repositories accessible to this installation using paginate
        // This handles cases where there are more than 100 repositories.
        const allRepos = await octokit.paginate(
            "GET /installation/repositories",
            { per_page: 100 }
        ) as any[];

        // 5. Sort from new to old (by created_at desc)
        const sortedRepos: any[] = [...allRepos].sort((a: any, b: any) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        // 6. Filter by search query if provided
        let filteredRepos: any[] = sortedRepos;
        if (query) {
            const lowQuery = query.toLowerCase();
            filteredRepos = sortedRepos.filter((repo: any) =>
                repo.full_name.toLowerCase().includes(lowQuery) ||
                (repo.description && repo.description.toLowerCase().includes(lowQuery))
            );

            // If searching, return only top 5 matches (as per reference implementation)
            filteredRepos = filteredRepos.slice(0, 5);
        }

        // 7. Map GitHub response to our frontend RepoConfig UI type
        const formattedRepos = filteredRepos.map((repo: any) => ({
            id: repo.id.toString(),
            name: repo.name,
            fullName: repo.full_name,
            description: repo.description || "",
            defaultBranch: repo.default_branch,
            isPrivate: repo.private,
            language: repo.language || "Unknown",
        }));

        return NextResponse.json(formattedRepos, { status: 200 });

    } catch (error) {
        console.error("Error fetching repositories:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
