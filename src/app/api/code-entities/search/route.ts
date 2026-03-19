import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import connectToDatabase from "@/lib/mongoose";
import CodeEntity from "@/models/CodeEntity";

// GET /api/code-entities/search?q=query&projectId=id
// Used for the "Add Traceability Link" autocomplete modal
export async function GET(req: NextRequest) {
    try {
        const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
        if (!token) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const query = searchParams.get("q");
        const projectId = searchParams.get("projectId");

        if (!projectId) {
            return NextResponse.json({ message: "projectId is required" }, { status: 422 });
        }

        await connectToDatabase();

        let dbQuery: any = { projectId };

        if (query) {
            // Case-insensitive regex search on the name field
            dbQuery.name = { $regex: query, $options: "i" };
        }

        // Limit to top 20 results for autocomplete performance
        const entities = await CodeEntity.find(dbQuery)
            .limit(20)
            .select("name type filePath signature")
            .lean();

        return NextResponse.json(entities);
    } catch (error) {
        console.error("Error searching code entities:", error);
        return NextResponse.json(
            { message: "Failed to search code entities" },
            { status: 500 }
        );
    }
}
