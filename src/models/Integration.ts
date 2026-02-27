import mongoose, { Schema, Document, Types } from "mongoose";

export type IntegrationProvider = "zendesk" | "discord" | "slack" | "gmail";

export interface IIntegration extends Document {
    projectId: Types.ObjectId;
    provider: IntegrationProvider;
    accessToken: string;
    refreshToken: string | null;
    channelId: string | null; // e.g. discord channel ID, slack channel ID
    configOverrides: Record<string, any>; // e.g. custom labels for gmail, specific tags for zendesk
    isActive: boolean;
    lastSyncedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const integrationSchema = new Schema<IIntegration>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        provider: {
            type: String,
            enum: ["zendesk", "discord", "slack", "gmail"],
            required: true,
        },
        accessToken: { type: String, required: true },
        refreshToken: { type: String, default: null },
        channelId: { type: String, default: null },
        configOverrides: { type: Schema.Types.Mixed, default: {} },
        isActive: { type: Boolean, default: true },
        lastSyncedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

integrationSchema.index({ projectId: 1, provider: 1 });

const Integration =
    mongoose.models.Integration ||
    mongoose.model<IIntegration>("Integration", integrationSchema);

export default Integration;
