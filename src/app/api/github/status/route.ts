import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import connectToDatabase from "@/lib/mongoose";
import Organization from "@/models/Organization";
import User from "@/models/User";

/**
 * GET /api/github/status
 * Checks if the current user's organization has a GitHub App installation.
 * Returns { installed: boolean, orgName?: string, avatarUrl?: string }.
 */
export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ installed: false }, { status: 200 });
        }

        await connectToDatabase();

        const dbUser = await User.findOne({ email: session.user.email });
        if (!dbUser) {
            return NextResponse.json({ installed: false }, { status: 200 });
        }

        const organization = await Organization.findOne({ ownerId: dbUser._id });

        if (organization && organization.vcsInstallationId) {
            return NextResponse.json({
                installed: true,
                orgName: organization.vcsOrgLogin || organization.name,
                avatarUrl: organization.vcsOrgAvatarUrl || "",
            }, { status: 200 });
        }

        return NextResponse.json({ installed: false }, { status: 200 });

    } catch (error) {
        console.error("Error checking GitHub status:", error);
        return NextResponse.json({ installed: false }, { status: 200 });
    }
}
