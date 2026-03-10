import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import { App } from "octokit";
import User from "@/models/User";

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const installationId = searchParams.get("installation_id");
    const setupAction = searchParams.get("setup_action");

    // 1. Validate request
    if (!installationId || setupAction !== "install") {
        return NextResponse.redirect(new URL("/onboarding?error=invalid_installation", req.url));
    }

    try {
        // 2. Authenticate the user
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.redirect(new URL("/auth?callbackUrl=/onboarding", req.url));
        }

        await connectToDatabase();

        // 3. Verify the installation with GitHub (Security check)
        const app = new App({
            appId: process.env.GITHUB_APP_ID!,
            privateKey: process.env.GITHUB_PRIVATE_KEY!,
        });

        // Use the app to get an octokit instance just for this installation
        const octokit = await app.getInstallationOctokit(Number(installationId));

        // Fetch the installation details to verify it and get the org account info
        const { data: installationData } = await octokit.rest.apps.getInstallation({
            installation_id: Number(installationId),
        });

        // 4. Find the user making the request (we need their ObjectId)
        // Note: In a robust app, we'd definitely find the user ID. 
        // For MVP, we'll just link it to the email if we don't have the user ID handy in the session.
        const dbUser = await User.findOne({ email: session.user.email });

        if (!dbUser) {
            return NextResponse.redirect(new URL("/onboarding?error=user_not_found", req.url));
        }

        // 5. Update or Create the Organization with the installation ID
        // For MVP, we assume one implicit organization per user driven by their GitHub account or email
        // Extract account info (both User and Org types have login/avatar_url at runtime)
        const account = installationData.account as { login?: string; avatar_url?: string; name?: string } | null;
        const accountLogin = account?.login || account?.name || dbUser.name || "Default Org";
        const accountAvatar = account?.avatar_url || dbUser.image || null;

        await Organization.findOneAndUpdate(
            { ownerId: dbUser._id },
            {
                $set: {
                    name: accountLogin,
                    slug: accountLogin.toLowerCase().replace(/[^a-z0-9]/g, '-'),
                    vcsProvider: "github",
                    vcsInstallationId: installationId.toString(),
                    vcsOrgLogin: accountLogin,
                    vcsOrgAvatarUrl: accountAvatar,
                    billingEmail: session.user.email,
                    plan: "free"
                }
            },
            { upsert: true, new: true }
        );

        // 6. Redirect back to onboarding step 2
        return NextResponse.redirect(new URL("/onboarding?step=2", req.url));

    } catch (error) {
        console.error("Error in GitHub App Callback:", error);
        return NextResponse.redirect(new URL("/onboarding?error=installation_failed", req.url));
    }
}
