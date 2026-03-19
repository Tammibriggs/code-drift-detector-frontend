import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import { App } from "octokit";
import User from "@/models/User";

/**
 * GET /api/repos/folders?owner=[owner]&repo=[repo]&path=[path]
 * Description: Fetch directory structure for a specific repository and path.
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const owner = searchParams.get("owner");
        const repo = searchParams.get("repo");
        const path = searchParams.get("path") || "";

        if (!owner || !repo) {
            return NextResponse.json({ message: "Owner and repo are required." }, { status: 422 });
        }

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

        // 4. Fetch contents
        const result = await octokit.rest.repos.getContent({
            owner,
            repo,
            path: path,
        });

        if (Array.isArray(result.data)) {
            const folders = result.data
                .filter((item: any) => item.type === "dir")
                .map((item: any) => item.name);

            return NextResponse.json(folders, { status: 200 });
        } else {
            // Not a directory or empty
            return NextResponse.json([], { status: 200 });
        }

    } catch (error: any) {
        // If not found, return empty array instead of error to keep UI clean
        if (error.status === 404) {
            return NextResponse.json([], { status: 200 });
        }
        console.error("Error fetching folders:", error);
        return NextResponse.json({ message: error.message || "Internal Server Error" }, { status: 500 });
    }
}
