import mongoose, { Schema, Document, Types } from "mongoose";

export interface ISuggestionEvidence extends Document {
    suggestionId: Types.ObjectId; // The suggestion this evidence points to
    type: "diff" | "source_code" | "ticket" | "pr_metadata";
    content: string; // E.g. the diff text, the raw code snippet, the ticket message.
    filePath: string | null; // Populated if evidence is source_code or diff
    sourceLink: string | null; // e.g. URL to PR, VCS commit, or Zendesk ticket.
    createdAt: Date;
    updatedAt: Date;
}

const suggestionEvidenceSchema = new Schema<ISuggestionEvidence>(
    {
        suggestionId: { type: Schema.Types.ObjectId, ref: "Suggestion", required: true },
        type: {
            type: String,
            enum: ["diff", "source_code", "ticket", "pr_metadata"],
            required: true,
        },
        content: { type: String, required: true },
        filePath: { type: String, default: null },
        sourceLink: { type: String, default: null },
    },
    { timestamps: true }
);

suggestionEvidenceSchema.index({ suggestionId: 1 });

const SuggestionEvidence =
    mongoose.models.SuggestionEvidence ||
    mongoose.model<ISuggestionEvidence>("SuggestionEvidence", suggestionEvidenceSchema);

export default SuggestionEvidence;
