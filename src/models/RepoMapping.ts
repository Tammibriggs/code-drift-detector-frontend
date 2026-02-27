import mongoose, { Schema, Document, Types } from "mongoose";

export interface IRepoMapping extends Document {
    projectId: Types.ObjectId;
    codeRepoId: Types.ObjectId;
    targetConfigs: {
        docsRepoId: Types.ObjectId;
        versionStrategy: "single" | "branch" | "directory" | "none";
        sourceVersionName: string;
        targetVersionName: string;
        watchedPaths: string[];
    }[];
    createdAt: Date;
    updatedAt: Date;
}

const repoMappingSchema = new Schema<IRepoMapping>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        codeRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        targetConfigs: [
            {
                docsRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
                versionStrategy: {
                    type: String,
                    enum: ["single", "branch", "directory", "none"],
                    default: "none",
                },
                sourceVersionName: { type: String, default: "" },
                targetVersionName: { type: String, default: "" },
                watchedPaths: { type: [String], default: [] },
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
