import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectToDatabase from "@/lib/mongoose";
import DocReference from "@/models/DocReference";
import { Types } from "mongoose";

// POST /api/doc-references — Create a new manual Traceability Link
export async function POST(req: NextRequest) {
    try {
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { docPageId, projectId, rawText, sectionHeading, lineStart, lineEnd, resolvedEntityIds, linkageReason } = body;

        // Basic validation
        if (!docPageId || !projectId || !rawText || !resolvedEntityIds || !Array.isArray(resolvedEntityIds) || resolvedEntityIds.length === 0) {
            return NextResponse.json(
                { message: "Missing required fields for manual traceability link" },
                { status: 422 }
            );
        }

        await connectToDatabase();

        // Create the manual DocReference (Traceability Link)
        const newReference = await DocReference.create({
            docPageId: new Types.ObjectId(docPageId),
            projectId: new Types.ObjectId(projectId),
            rawText,
            extractionSource: "inline_code", // Default for manual selections
            sectionHeading: sectionHeading || null,
            lineStart: lineStart || null,
            lineEnd: lineEnd || null,
            resolvedEntityIds: resolvedEntityIds.map((id: string) => new Types.ObjectId(id)),
            isStale: false,
            creationMethod: "manual",
            linkageReason: linkageReason || null,
            lastResolvedAt: new Date(),
        });

        return NextResponse.json({ message: "Traceability link created", data: newReference }, { status: 201 });
    } catch (error) {
        console.error("Error creating manual DocReference:", error);
        return NextResponse.json(
            { message: "Failed to create traceability link. Please try again later." },
            { status: 500 }
        );
    }
}
