import mongoose, { Schema, Document, Types } from "mongoose";

export type ProjectRole = "admin" | "editor" | "viewer";

export interface IProjectMember extends Document {
    projectId: Types.ObjectId;
    userId: Types.ObjectId;
    role: ProjectRole;
    invitedBy: Types.ObjectId | null;
    joinedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const projectMemberSchema = new Schema<IProjectMember>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        role: { type: String, enum: ["admin", "editor", "viewer"], default: "viewer" },
        invitedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
        joinedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

projectMemberSchema.index({ projectId: 1, userId: 1 }, { unique: true });
projectMemberSchema.index({ userId: 1 });

const ProjectMember =
    mongoose.models.ProjectMember ||
    mongoose.model<IProjectMember>("ProjectMember", projectMemberSchema);

export default ProjectMember;
