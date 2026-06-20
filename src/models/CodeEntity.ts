import mongoose, { Schema, Document, Types } from "mongoose";

export type CodeEntityType =
    | "function"
    | "method"
    | "class"
    | "interface"
    | "type"
    | "enum"
    | "property"   // Named field/property in an interface or object type body
    | "constant"   // Named constant value in an enum body or Python Enum subclass
    | "endpoint"
    | "cli_command"
    | "config_key"
    | "error_code"
    | "accessor"; // Sub-resource accessor (class field that instantiates another class)

// Represents a single parameter of a method/function
export interface ICodeEntityParameter {
    name: string;
    type: string | null; // Type annotation if available (null for untyped languages)
    defaultValue: string | null; // Default value if specified
    isOptional: boolean;
}

export interface ICodeEntity extends Document {
    repositoryId: Types.ObjectId;
    projectId: Types.ObjectId;
    name: string; // e.g. "getUserSettings"
    type: CodeEntityType;
    filePath: string; // e.g. "src/api/users.ts"
    lineStart: number | null;
    lineEnd: number | null;
    signature: string; // e.g. "getUserSettings(userId: string): Promise<UserSettings>"
    parentName: string | null; // e.g. class name if this is a method — "UserController"
    isExported: boolean; // Whether the entity is explicitly exported
    isSupportingType: boolean; // True for interfaces/types/enums (not flagged as undocumented)
    isOverloaded: boolean; // True when this function/method has overload signatures (only the implementation is extracted)
    parameters: ICodeEntityParameter[]; // Ordered list of method/function parameters
    inheritanceChain: string[]; // Direct parent classes/interfaces, e.g. ["AbstractPage", "Iterable"]
    aliases: string[]; // Alternative exported names, e.g. ["AuthClient", "Auth"]
    reExportedFrom: string[]; // Package URIs that re-export this entity, e.g. ["langchain"] for an entity defined in "@langchain/core"
    language: string; // The language the code entity was extracted from
    packageURI: string | null; // e.g. "@langchain/react" or "langchain_core"
    associatedType: string[]; // Evaluated types, return types, or class names
    lastIndexedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const codeEntitySchema = new Schema<ICodeEntity>(
    {
        repositoryId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        name: { type: String, required: true },
        type: {
            type: String,
            enum: [
                "function",
                "method",
                "class",
                "interface",
                "type",
                "enum",
                "property",
                "constant",
                "endpoint",
                "cli_command",
                "config_key",
                "error_code",
                "accessor",
            ],
            required: true,
        },
        filePath: { type: String, required: true },
        lineStart: { type: Number, default: null },
        lineEnd: { type: Number, default: null },
        signature: { type: String, default: "" },
        parentName: { type: String, default: null },
        isExported: { type: Boolean, default: false },
        isSupportingType: { type: Boolean, default: false },
        // True when the function/method is overloaded (implementation with a body, stubs are dropped)
        isOverloaded: { type: Boolean, default: false },
        // Ordered parameter list for methods/functions (enables drift detection)
        parameters: {
            type: [
                {
                    name: { type: String, required: true },
                    type: { type: String, default: null },
                    defaultValue: { type: String, default: null },
                    isOptional: { type: Boolean, default: false },
                },
            ],
            default: [],
        },
        // Direct parent classes/interfaces for inheritance-based resolution
        inheritanceChain: { type: [String], default: [] },
        // Alternative exported names (e.g. re-exports, import aliases)
        aliases: { type: [String], default: [] },
        // Other package URIs that re-export this entity (e.g. ["langchain"] for an entity defined in "@langchain/core")
        reExportedFrom: { type: [String], default: [] },
        language: { type: String, required: true },
        packageURI: { type: String, default: null },
        associatedType: { type: [String], default: [] },
        lastIndexedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

// Fast lookup: "which code entities exist in this file?"
codeEntitySchema.index({ repositoryId: 1, filePath: 1 });
// Fast lookup: "does this entity name exist in this repo?"
codeEntitySchema.index({ repositoryId: 1, name: 1 });
// Fast lookup: qualified type resolution (e.g., Core.RequestOptions → name=RequestOptions, parentName=Core)
codeEntitySchema.index({ repositoryId: 1, name: 1, parentName: 1 });
codeEntitySchema.index({ projectId: 1 });

const CodeEntity =
    mongoose.models.CodeEntity ||
    mongoose.model<ICodeEntity>("CodeEntity", codeEntitySchema);

export default CodeEntity;
