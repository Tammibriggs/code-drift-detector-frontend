import mongoose, { Schema, Document, Types } from "mongoose";

export type SuggestionStatus = "pending" | "drafting" | "needs_review" | "approved" | "rejected" | "merged";
export type TargetDocType = "migration" | "troubleshooting" | "how-to" | "conceptual" | "faq";
export type ConfidenceLevel = "high" | "medium" | "low";

export interface ISuggestion extends Document {
    projectId: Types.ObjectId;
    docsRepoId: Types.ObjectId;
    targetVersionName: string; // The branch or folder to target in the docs repo. "" if single version
    title: string;
    description: string;
    triggerSource: "pr" | "release" | "support_signal";
    status: SuggestionStatus;
    severity: "critical" | "high" | "medium" | "low";
    suggestedDocType: TargetDocType;
    overallConfidence: ConfidenceLevel; // Confidence calculated after evidence evaluation
    impactScore: number; // 0-100 indicating importance
    assignedTo: Types.ObjectId | null;

    // The document pages the engine has identified as targets for modification
    impactedDocPages: Array<{
        docPageId: Types.ObjectId;
        confidence: ConfidenceLevel; // Identifier extraction vs semantic search
    }>;

    createdAt: Date;
    updatedAt: Date;
}

const suggestionSchema = new Schema<ISuggestion>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        docsRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        targetVersionName: { type: String, default: "" },
        title: { type: String, required: true },
        description: { type: String, required: true },
        triggerSource: {
            type: String,
            enum: ["pr", "release", "support_signal"],
            required: true,
        },
        status: {
            type: String,
            enum: [
                "pending",
                "drafting",
                "needs_review",
                "approved",
                "rejected",
                "merged",
            ],
            default: "pending",
        },
        severity: {
            type: String,
            enum: ["critical", "high", "medium", "low"],
            default: "medium",
        },
        suggestedDocType: {
            type: String,
            enum: ["migration", "troubleshooting", "how-to", "conceptual", "faq"],
            required: true,
        },
        overallConfidence: {
            type: String,
            enum: ["high", "medium", "low"],
            required: true,
        },
        impactScore: { type: Number, default: 0 },
        assignedTo: { type: Schema.Types.ObjectId, ref: "User", default: null },
        impactedDocPages: [
            {
                docPageId: { type: Schema.Types.ObjectId, ref: "DocPage", required: true },
                confidence: {
                    type: String,
                    enum: ["high", "medium", "low"],
                    required: true,
                },
            },
        ],
    },
    { timestamps: true }
);

suggestionSchema.index({ projectId: 1, status: 1 });
suggestionSchema.index({ projectId: 1, severity: 1 });

const Suggestion =
    mongoose.models.Suggestion || mongoose.model<ISuggestion>("Suggestion", suggestionSchema);

export default Suggestion;
