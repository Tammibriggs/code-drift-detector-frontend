import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default async function middleware(req: NextRequest) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    const { pathname } = req.nextUrl;
    const isOnboarded = (token as any)?.isOnboarded === true;

    // 1. Redirect authenticated users away from /auth
    if (token && pathname === "/auth") {
        return NextResponse.redirect(new URL(isOnboarded ? "/dashboard" : "/onboarding", req.url));
    }

    // 2. Require authentication for protected routes
    if (!token && (pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding"))) {
        return NextResponse.redirect(new URL("/auth", req.url));
    }

    // 3. Redirect unonboarded users from dashboard or root to onboarding
    // if (token && !isOnboarded && (pathname.startsWith("/dashboard") || pathname === "/")) {
    //     return NextResponse.redirect(new URL("/onboarding", req.url));
    // }

    // 4. Redirect onboarded users away from onboarding to dashboard
    if (token && isOnboarded && pathname.startsWith("/onboarding")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/", "/auth", "/dashboard/:path*", "/onboarding/:path*"],
};
