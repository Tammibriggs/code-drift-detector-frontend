import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectToDatabase from "@/lib/mongoose";
import DocPage from "@/models/DocPage";

// GET /api/doc-pages — Get all documentation pages for a project
export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const projectId = searchParams.get("projectId");

        if (!projectId) {
            return NextResponse.json(
                { message: "Missing required parameter: projectId" },
                { status: 422 }
            );
        }

        await connectToDatabase();

        // Find pages, excluding the heavy textContent field to keep response lightweight
        const pages = await DocPage.find({ projectId })
            .select("title path headings codeBlockLanguages createdAt updatedAt")
            .sort({ path: 1 });

        return NextResponse.json(pages, { status: 200 });
    } catch (error) {
        console.error("Error fetching doc pages:", error);
        return NextResponse.json(
            { message: "Failed to fetch doc pages. Please try again later." },
            { status: 500 }
        );
    }
}
