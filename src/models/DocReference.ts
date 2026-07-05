import mongoose, { Schema, Document, Types } from "mongoose";
import { v4 as uuidv4 } from 'uuid';

export type DocReferenceSource =
    | "code_block"
    | "inline_code"
    | "endpoint"
    | "cli_command"
    | "config_key"
    | "error_code";

// Broad initial classification of the extracted term (refined by context during reconciliation)
export type DocReferenceProbableKind =
    | "callable"    // term() — could be function or method, context determines
    | "type_like"   // PascalCase — could be class, interface, enum
    | "accessor"    // Parent.term (no parens) — sub-resource access
    | "endpoint"    // GET /path, POST /path
    | "cli_command" // --flag, command names
    | "property"       // final segment in a chain (e.g. tool_id in client.auth.tool_id)
    | "unknown";    // Let reconciliation determine

// Drift types detected post-reconciliation
export type DocReferenceDriftType =
    | "parameter_count"
    | "parameter_type"
    | "typo"
    | "case_error"
    | "hierarchy"
    | "signature";

export interface IDocReferenceDrift {
    type: DocReferenceDriftType;
    detail: string; // Human-readable description of the drift
}

export interface IDocReferenceContext {
    immediate: Types.ObjectId[]; // IDs of other DocReferences in the same term list
    local: Types.ObjectId[];     // IDs of other DocReferences in the same section
    global: Types.ObjectId[];    // IDs of other DocReferences in the same page
}

export interface IDocReference extends Document<string> {
    _id: string;
    docPageId: Types.ObjectId;
    projectId: Types.ObjectId;
    rawText: string; // The exact text extracted, e.g. "getUserSettings(userId)"
    extractionSource: DocReferenceSource;
    sectionHeading: string | null; // The nearest heading above the reference
    lineStart: number | null;
    lineEnd: number | null;
    charStart: number | null;
    charEnd: number | null;
    nameCharEnd: number | null;
    probableKind: DocReferenceProbableKind | null; // Broad classification from syntax
    codeBlockLanguage: string | null; // The language of the code block if extractionSource is 'code_block'
    codeBlockTags: string[]; // Raw tags attached to the code block
    parent: Types.ObjectId | null; // Preceding term in the term list
    rootParentId: Types.ObjectId | null; // Root term in the code chain
    context: IDocReferenceContext;
    variableName: string | null; // For 'type_like' terms extracted from variable instantiations
    firstSegment: string | null; // The root namespace or first segment of a dotted reference chain
    surroundingText: string | null; // ~200 chars around the term for stdlib/LLM filtering
    packageURIs: string[]; // Imported packages from which the definition may originate (multiple for multi-language inline refs)
    isDestructured: boolean; // True if the variable was destructured from its source
    isVariableResolved: boolean;
    extractionIndex: number; // Chronological extraction order of the term
    resolvedEntityIds: Types.ObjectId[]; // Empty array = unresolved / stale reference
    isStale: boolean; // True when resolvedEntityIds is empty after resolution attempt
    drifts: IDocReferenceDrift[]; // Post-reconciliation documentation drift detections
    creationMethod: "auto_extracted" | "manual";
    linkageReason: string | null; // Why the user added this link (used to guide AI)
    lastResolvedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const docReferenceSchema = new Schema<IDocReference>(
    {
        _id: { type: String, default: () => uuidv4() },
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
        charStart: { type: Number, default: null },
        charEnd: { type: Number, default: null },
        // Broad classification of the term (callable, type_like, accessor, etc.)
        probableKind: {
            type: String,
            enum: ["callable", "type_like", "accessor", "endpoint", "cli_command", "property", "unknown"],
            default: null,
        },
        codeBlockLanguage: { type: String, default: null },
        codeBlockTags: { type: [String], default: [] },
        parent: { type: Schema.Types.ObjectId, ref: "DocReference", default: null },
        rootParentId: { type: Schema.Types.ObjectId, ref: "DocReference", default: null },
        context: {
            immediate: [{ type: Schema.Types.ObjectId, ref: "DocReference" }],
            local: [{ type: Schema.Types.ObjectId, ref: "DocReference" }],
            global: [{ type: Schema.Types.ObjectId, ref: "DocReference" }],
        },
        variableName: { type: String, default: null },
        firstSegment: { type: String, default: null },
        packageURIs: { type: [String], default: [] },
        isDestructured: { type: Boolean, default: false },
        isVariableResolved: { type: Boolean, default: false },
        extractionIndex: { type: Number, required: true },
        // ~200 chars surrounding the term (used ONLY for external ref filter and LLM fallback)
        surroundingText: { type: String, default: null },
        resolvedEntityIds: {
            type: [{ type: Schema.Types.ObjectId, ref: "CodeEntity" }],
            default: [],
        },
        isStale: { type: Boolean, default: false },
        // Post-reconciliation drift detections
        drifts: {
            type: [
                {
                    type: {
                        type: String,
                        enum: ["parameter_count", "parameter_type", "typo", "case_error", "hierarchy", "signature"],
                        required: true,
                    },
                    detail: { type: String, required: true },
                },
            ],
            default: [],
        },
        creationMethod: {
            type: String,
            enum: ["auto_extracted", "manual"],
            default: "auto_extracted",
        },
        linkageReason: { type: String, default: null },
        lastResolvedAt: { type: Date, default: null },
    },
    { timestamps: true, _id: false }
);

// Find all references in a doc page
docReferenceSchema.index({ docPageId: 1 });
// Find all stale references in a project
docReferenceSchema.index({ projectId: 1, isStale: 1 });
// Find all doc references pointing to a specific code entity (the core TLR lookup)
docReferenceSchema.index({ resolvedEntityIds: 1 });
// Local context query: all terms in the same section of a doc page (reconciliation)
docReferenceSchema.index({ docPageId: 1, sectionHeading: 1 });
// Project-wide lookup for reconciliation
docReferenceSchema.index({ projectId: 1, docPageId: 1 });

const DocReference =
    mongoose.models.DocReference ||
    mongoose.model<IDocReference>("DocReference", docReferenceSchema);

export default DocReference;
