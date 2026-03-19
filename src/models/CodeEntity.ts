import mongoose, { Schema, Document, Types } from "mongoose";

export type CodeEntityType =
    | "function"
    | "method"
    | "class"
    | "interface"
    | "type"
    | "enum"
    | "endpoint"
    | "cli_command"
    | "constant"
    | "config_key"
    | "error_code";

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
                "endpoint",
                "cli_command",
                "constant",
                "config_key",
                "error_code",
            ],
            required: true,
        },
        filePath: { type: String, required: true },
        lineStart: { type: Number, default: null },
        lineEnd: { type: Number, default: null },
        signature: { type: String, default: "" },
        parentName: { type: String, default: null },
        isExported: { type: Boolean, default: false },
        lastIndexedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

// Fast lookup: "which code entities exist in this file?"
codeEntitySchema.index({ repositoryId: 1, filePath: 1 });
// Fast lookup: "does this entity name exist in this repo?"
codeEntitySchema.index({ repositoryId: 1, name: 1 });
codeEntitySchema.index({ projectId: 1 });

const CodeEntity =
    mongoose.models.CodeEntity ||
    mongoose.model<ICodeEntity>("CodeEntity", codeEntitySchema);

export default CodeEntity;
