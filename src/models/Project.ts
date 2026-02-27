import mongoose, { Schema, Document, Types } from "mongoose";

export interface IProject extends Document {
    name: string;
    slug: string;
    description: string;
    organizationId: Types.ObjectId;
    agentInstructions: string;
    settings: {
        defaultEnforcementPolicy: "suggest" | "require";
        defaultSensitivityLevel: "low" | "medium" | "high";
    };
    onboardingCompletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, trim: true },
        description: { type: String, default: "" },
        organizationId: { type: Schema.Types.ObjectId, ref: "Organization", required: true },
        agentInstructions: { type: String, default: "" },
        settings: {
            defaultEnforcementPolicy: {
                type: String,
                enum: ["suggest", "require"],
                default: "suggest",
            },
            defaultSensitivityLevel: {
                type: String,
                enum: ["low", "medium", "high"],
                default: "medium",
            },
        },
        onboardingCompletedAt: { type: Date, default: null },
    },
    { timestamps: true }
);

projectSchema.index({ organizationId: 1 });
projectSchema.index({ organizationId: 1, slug: 1 }, { unique: true });

const Project =
    mongoose.models.Project || mongoose.model<IProject>("Project", projectSchema);

export default Project;
