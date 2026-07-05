import mongoose, { Schema, Document, Types } from "mongoose";

// Configuration that is unique per source code repo within the mapping
export interface ISourceConfig {
    codeRepoId: Types.ObjectId;
    sourceBranch: string;
    excludedPaths: string[];
    docsLocation: "same" | "different";
    // Only populated when docsLocation === "same"
    docsDirectory?: string;
}

export interface IRepoMapping extends Document {
    projectId: Types.ObjectId;
    // All source code repos that feed into the same public docs
    codeRepoIds: Types.ObjectId[];
    // Per-repo source configurations (one entry per codeRepoId)
    sourceConfigs: ISourceConfig[];
    // Shared documentation targets (used when docsLocation === "different")
    targetConfigs: {
        docsRepoId: Types.ObjectId;
        docsDirectory?: string;
        docsBranch?: string;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const sourceConfigSchema = new Schema<ISourceConfig>(
    {
        codeRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        sourceBranch: { type: String, required: true },
        excludedPaths: { type: [String], default: [] },
        docsLocation: { type: String, enum: ["same", "different"], required: true },
        docsDirectory: { type: String, default: "" },
    },
    { _id: false } // Sub-documents don't need their own _id
);

const repoMappingSchema = new Schema<IRepoMapping>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        codeRepoIds: [{ type: Schema.Types.ObjectId, ref: "Repository" }],
        sourceConfigs: [sourceConfigSchema],
        targetConfigs: [
            {
                docsRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
                docsDirectory: { type: String, default: "" },
                docsBranch: { type: String, default: "" },
            },
        ],
    },
    { timestamps: true }
);

// One mapping document per project (MVP: all repos share a single mapping)
repoMappingSchema.index({ projectId: 1 }, { unique: true });

const RepoMapping =
    mongoose.models.RepoMapping ||
    mongoose.model<IRepoMapping>("RepoMapping", repoMappingSchema);

export default RepoMapping;
