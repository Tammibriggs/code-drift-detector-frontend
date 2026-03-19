import mongoose, { Schema, Document, Types } from "mongoose";

export type DocReferenceSource =
    | "code_block"
    | "inline_code"
    | "endpoint"
    | "cli_command"
    | "config_key"
    | "error_code";

export interface IDocReference extends Document {
    docPageId: Types.ObjectId;
    projectId: Types.ObjectId;
    rawText: string; // The exact text extracted, e.g. "getUserSettings(userId)"
    extractionSource: DocReferenceSource;
    sectionHeading: string | null; // The nearest heading above the reference
    lineStart: number | null;
    lineEnd: number | null;
    resolvedEntityId: Types.ObjectId | null; // null = unresolved / stale reference
    isStale: boolean; // True when resolvedEntityId is null after resolution attempt
    creationMethod: "auto_extracted" | "manual";
    linkageReason: string | null; // Why the user added this link (used to guide AI)
    lastResolvedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const docReferenceSchema = new Schema<IDocReference>(
    {
        docPageId: { type: Schema.Types.ObjectId, ref: "DocPage", required: true },
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        rawText: { type: String, required: true },
        extractionSource: {
            type: String,
            enum: [
                "code_block",
                "inline_code",
                "endpoint",
                "cli_command",
                "config_key",
                "error_code",
            ],
            required: true,
        },
        sectionHeading: { type: String, default: null },
        lineStart: { type: Number, default: null },
        lineEnd: { type: Number, default: null },
        resolvedEntityId: {
            type: Schema.Types.ObjectId,
            ref: "CodeEntity",
            default: null,
        },
        isStale: { type: Boolean, default: false },
        creationMethod: {
            type: String,
            enum: ["auto_extracted", "manual"],
            default: "auto_extracted",
        },
        linkageReason: { type: String, default: null },
        lastResolvedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

// Find all references in a doc page
docReferenceSchema.index({ docPageId: 1 });
// Find all stale references in a project
docReferenceSchema.index({ projectId: 1, isStale: 1 });
// Find all doc references pointing to a specific code entity (the core TLR lookup)
docReferenceSchema.index({ resolvedEntityId: 1 });

const DocReference =
    mongoose.models.DocReference ||
    mongoose.model<IDocReference>("DocReference", docReferenceSchema);

export default DocReference;
