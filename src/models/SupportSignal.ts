import mongoose, { Schema, Document, Types } from "mongoose";

export type SignalSeverity = "critical" | "high" | "medium" | "low";

export interface ISupportSignal extends Document {
    projectId: Types.ObjectId;
    integrationId: Types.ObjectId; // E.g., Zendesk, Discord, Slack, Gmail or VCS Issues
    sourceType: "zendesk" | "discord" | "slack" | "gmail" | "vcs_issue";
    clusterId: string | null; // A unique ID for related signals that grouped together. If single ticket, null.
    frequencyCount: number; // The number of times this exact or highly similar signal was seen
    title: string; // The summarized title of the issue cluster
    excerpt: string; // PII-masked excerpt of the ticket
    externalLink: string; // URL back to Zendesk/Discord etc.
    severity: SignalSeverity;
    isProcessed: boolean; // Flag if this has been transformed into a suggestion yet
    createdAt: Date;
    updatedAt: Date;
}

const supportSignalSchema = new Schema<ISupportSignal>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        integrationId: { type: Schema.Types.ObjectId, ref: "Integration", required: true },
        sourceType: {
            type: String,
            enum: ["zendesk", "discord", "slack", "gmail", "vcs_issue"],
            required: true,
        },
        clusterId: { type: String, default: null },
        frequencyCount: { type: Number, default: 1 },
        title: { type: String, required: true },
        excerpt: { type: String, required: true },
        externalLink: { type: String, required: true },
        severity: {
            type: String,
            enum: ["critical", "high", "medium", "low"],
            default: "medium",
        },
        isProcessed: { type: Boolean, default: false },
    },
    { timestamps: true }
);

supportSignalSchema.index({ projectId: 1, isProcessed: 1 });
supportSignalSchema.index({ clusterId: 1 }, { sparse: true });

const SupportSignal =
    mongoose.models.SupportSignal ||
    mongoose.model<ISupportSignal>("SupportSignal", supportSignalSchema);

export default SupportSignal;
