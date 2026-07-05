import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectToDatabase from "@/lib/mongoose";
import DocPage from "@/models/DocPage";
import DocReference from "@/models/DocReference";
import "@/models/CodeEntity"; // Ensure CodeEntity model is registered
import "@/models/Repository"

// GET /api/doc-pages/[id] — Get detail of a specific doc page and its references
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        if (!id) {
            return NextResponse.json(
                { message: "Missing required parameter: id" },
                { status: 422 }
            );
        }

        await connectToDatabase();

        const page = await DocPage.findById(id);
        if (!page) {
            return NextResponse.json(
                { message: "Doc page not found" },
                { status: 404 }
            );
        }

        // Fetch all doc references for this page, populating resolved code entities
        const references = await DocReference.find({ docPageId: id })
            .populate({
                path: "resolvedEntityIds",
                populate: {
                    path: "repositoryId",
                    model: "Repository"
                }
            })
            .sort({ extractionIndex: 1 })
            .lean();

        return NextResponse.json({ page, references }, { status: 200 });
    } catch (error) {
        console.error("Error fetching doc page details:", error);
        return NextResponse.json(
            { message: "Failed to fetch doc page details. Please try again later." },
            { status: 500 }
        );
    }
}
