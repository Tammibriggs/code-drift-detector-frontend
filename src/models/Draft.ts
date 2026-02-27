import mongoose, { Schema, Document, Types } from "mongoose";

export interface IDraft extends Document {
    suggestionId: Types.ObjectId;
    docPageId: Types.ObjectId | null; // Null if it's a completely new file
    content: string; // the Markdown/MDX content
    structuredClaims: Array<{
        statement: string;
        evidenceId: Types.ObjectId; // Reference to SuggestionEvidence for full evidence details
        confidence: "high" | "medium" | "low";
        startLine: number; // Line in draft content where this claim starts (1-indexed)
        endLine: number; // Line in draft content where this claim ends (1-indexed)
        suggestedText: string; // The specific text block proposed by the AI for this claim
        originalText: string; // The text that was there originally (empty for new additions)
        status: "pending" | "accepted" | "rejected";
    }>;
    aiTraceLog: string; // The "why I suggested this" chain of thought for the human reviewer
    status: "draft_agent" | "human_edited" | "rejected" | "pr_created";
    vcsPrUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const draftSchema = new Schema<IDraft>(
    {
        suggestionId: { type: Schema.Types.ObjectId, ref: "Suggestion", required: true },
        docPageId: { type: Schema.Types.ObjectId, ref: "DocPage", default: null },
        content: { type: String, required: true },
        structuredClaims: [
            {
                statement: { type: String, required: true },
                evidenceId: { type: Schema.Types.ObjectId, ref: "SuggestionEvidence", required: true },
                confidence: {
                    type: String,
                    enum: ["high", "medium", "low"],
                    required: true,
                },
                startLine: { type: Number, required: true },
                endLine: { type: Number, required: true },
                suggestedText: { type: String, required: true },
                originalText: { type: String, required: true },
                status: {
                    type: String,
                    enum: ["pending", "accepted", "rejected"],
                    default: "pending",
                },
            },
        ],
        aiTraceLog: { type: String, required: true },
        status: {
            type: String,
            enum: ["draft_agent", "human_edited", "rejected", "pr_created"],
            default: "draft_agent",
        },
        vcsPrUrl: { type: String, default: null },
    },
    { timestamps: true }
);

draftSchema.index({ suggestionId: 1 });
draftSchema.index({ status: 1 });

const Draft = mongoose.models.Draft || mongoose.model<IDraft>("Draft", draftSchema);

export default Draft;
