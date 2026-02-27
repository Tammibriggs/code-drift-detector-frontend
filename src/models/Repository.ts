import mongoose, { Schema, Document, Types } from "mongoose";

export interface IRepository extends Document {
    projectId: Types.ObjectId;
    vcsId: string;
    name: string;
    fullName: string;
    description: string;
    defaultBranch: string;
    language: string;
    isMocked: boolean; // For MVP/Demo purposes
    createdAt: Date;
    updatedAt: Date;
}

const repositorySchema = new Schema<IRepository>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        vcsId: { type: String, required: true },
        name: { type: String, required: true, trim: true },
        fullName: { type: String, required: true, trim: true },
        description: { type: String, default: "" },
        defaultBranch: { type: String, default: "main" },
        language: { type: String, default: "" },
        isMocked: { type: Boolean, default: false },
    },
    { timestamps: true }
);

// A repo can only appear once in a specific project
repositorySchema.index({ projectId: 1, vcsId: 1 }, { unique: true });
repositorySchema.index({ projectId: 1 });

const Repository =
    mongoose.models.Repository ||
    mongoose.model<IRepository>("Repository", repositorySchema);

export default Repository;
