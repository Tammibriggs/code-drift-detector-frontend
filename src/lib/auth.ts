import { NextAuthOptions } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import connectToDatabase from "./mongoose";
import User from "@/models/User";
import Organization from "@/models/Organization";
import Project from "@/models/Project";
import { encrypt } from "./encryption";

if (!process.env.NEXTAUTH_SECRET) {
    console.warn("⚠️  WARNING: NEXTAUTH_SECRET is not set in environment variables.");
    console.warn("⚠️  This will cause the 'ikm' error and break authentication.");
}

export const authOptions: NextAuthOptions = {
    providers: [
        GithubProvider({
            clientId: process.env.GITHUB_ID!,
            clientSecret: process.env.GITHUB_SECRET!,
        }),
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
    ],
    callbacks: {
        async signIn({ user, account, profile }) {
            await connectToDatabase();

            const existingUser = await User.findOne({ email: user.email });

            if (!existingUser) {
                await User.create({
                    name: user.name,
                    email: user.email,
                    image: user.image,
                    googleId: account?.provider === "google" ? account.providerAccountId : null,
                    vcsProvider: account?.provider === "github" ? "github" : null,
                    vcsId: account?.provider === "github" ? account.providerAccountId : null,
                    vcsLogin: (profile as any)?.login || null,
                    vcsAccessToken: account?.access_token ? encrypt(account.access_token) : null,
                });
            } else {
                // Update existing user with new tokens or info if needed
                const updateData: any = {
                    name: user.name,
                    image: user.image,
                };

                if (account?.provider === "github") {
                    updateData.vcsProvider = "github";
                    updateData.vcsId = account.providerAccountId;
                    updateData.vcsLogin = (profile as any)?.login || null;
                    if (account.access_token) {
                        updateData.vcsAccessToken = encrypt(account.access_token);
                    }
                } else if (account?.provider === "google") {
                    updateData.googleId = account.providerAccountId;
                }

                await User.updateOne({ email: user.email }, { $set: updateData });
            }

            return true;
        },

        async jwt({ token, trigger }) {
            // On initial sign-in or when the session is explicitly updated (e.g. after onboarding),
            // check the database for the user's onboarding status.
            if (trigger === "signIn" || trigger === "update" || !("isOnboarded" in token)) {
                try {
                    await connectToDatabase();

                    const dbUser = await User.findOne({ email: token.email });
                    if (dbUser) {
                        const organization = await Organization.findOne({ ownerId: dbUser._id });
                        if (organization) {
                            const project = await Project.findOne({ organizationId: organization._id });
                            token.isOnboarded = !!project?.onboardingCompletedAt;
                        } else {
                            token.isOnboarded = false;
                        }
                    } else {
                        token.isOnboarded = false;
                    }
                } catch (error) {
                    console.error("Error checking onboarding status in JWT callback:", error);
                    // Default to false if there's an error to be safe
                    token.isOnboarded = false;
                }
            }

            return token;
        },

        async session({ session, token }) {
            if (session.user) {
                (session.user as any).id = token.sub;
                (session.user as any).isOnboarded = token.isOnboarded ?? false;
            }
            return session;
        },
    },
    pages: {
        signIn: "/auth",
    },
    secret: process.env.NEXTAUTH_SECRET,
};
