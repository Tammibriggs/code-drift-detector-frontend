import mongoose, { Schema, Document, Types } from "mongoose";

export interface IRepoMapping extends Document {
    projectId: Types.ObjectId;
    codeRepoId: Types.ObjectId;
    docsLocation: "same" | "different";
    sourceBranch: string;
    excludedPaths: string[];
    targetConfigs: {
        docsRepoId: Types.ObjectId;
        docsDirectory?: string;
        docsBranch?: string;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const repoMappingSchema = new Schema<IRepoMapping>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        codeRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        docsLocation: { type: String, enum: ["same", "different"], required: true },
        sourceBranch: { type: String, required: true },
        excludedPaths: { type: [String], default: [] },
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

// A code repo can only have one mapping within a specific project
repoMappingSchema.index({ projectId: 1, codeRepoId: 1 }, { unique: true });
repoMappingSchema.index({ projectId: 1 });

const RepoMapping =
    mongoose.models.RepoMapping ||
    mongoose.model<IRepoMapping>("RepoMapping", repoMappingSchema);

export default RepoMapping;
