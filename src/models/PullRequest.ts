import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPullRequest extends Document {
    projectId: Types.ObjectId;
    repositoryId: Types.ObjectId;
    vcsPrId: string; // The global PR ID from the VCS
    vcsPrNumber: number; // The PR number in the repo (e.g. #42)
    title: string;
    description: string;
    authorVcsLogin: string;
    url: string;
    baseBranch: string;
    headBranch: string;
    state: "open" | "closed" | "merged";
    isDraft: boolean;
    labels: string[];
    mergedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const pullRequestSchema = new Schema<IPullRequest>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        repositoryId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        vcsPrId: { type: String, required: true, unique: true },
        vcsPrNumber: { type: Number, required: true },
        title: { type: String, required: true },
        description: { type: String, default: "" },
        authorVcsLogin: { type: String, required: true },
        url: { type: String, required: true },
        baseBranch: { type: String, required: true },
        headBranch: { type: String, required: true },
        state: {
            type: String,
            enum: ["open", "closed", "merged"],
            required: true,
        },
        isDraft: { type: Boolean, default: false },
        labels: { type: [String], default: [] },
        mergedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

pullRequestSchema.index({ repositoryId: 1, vcsPrNumber: 1 }, { unique: true });
pullRequestSchema.index({ projectId: 1, state: 1 });

const PullRequest =
    mongoose.models.PullRequest ||
    mongoose.model<IPullRequest>("PullRequest", pullRequestSchema);

export default PullRequest;
