import mongoose, { Schema, Document, Types } from "mongoose";

export interface IIgnoredTerm extends Document {
    projectId: Types.ObjectId;
    rawText: string;
    firstSegment: string | null;
    surroundingText: string | null;
    language: string | null;
    caughtBy: "static" | "llm" | "manual";
    createdAt: Date;
    updatedAt: Date;
}

const ignoredTermSchema = new Schema<IIgnoredTerm>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        rawText: { type: String, required: true },
        firstSegment: { type: String, default: null },
        surroundingText: { type: String, default: null },
        language: { type: String, default: null },
        caughtBy: {
            type: String,
            enum: ["static", "llm", "manual"],
            required: true,
        },
    },
    { timestamps: true }
);

ignoredTermSchema.index({ projectId: 1 });

const IgnoredTerm =
    mongoose.models.IgnoredTerm ||
    mongoose.model<IIgnoredTerm>("IgnoredTerm", ignoredTermSchema);

export default IgnoredTerm;
