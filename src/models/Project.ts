import mongoose, { Schema, Document, Types } from "mongoose";

export interface IProjectHealthScore {
    score: number;          // 0-100 composite score
    grade: string;          // A, B, C, D, F
    coveragePercent: number; // % of code entities with ≥1 doc reference
    staleCount: number;     // Obsolete/unresolved doc references
    driftCount: number;     // Documentation drifts detected
    lastComputedAt: Date;
}

export interface IInitialScanStatus {
    status: "idle" | "pending" | "running" | "complete" | "error";
    progress: number;       // 0–100
    phase: "indexing_code" | "extracting_docs" | "extracting_references" | "reconciling" | "upserting_references" | "done" | "error";
    startedAt: Date | null;
    completedAt: Date | null;
    error: string | null;
}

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
    healthScore: IProjectHealthScore | null;
    initialScanStatus: IInitialScanStatus;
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
        healthScore: {
            score: { type: Number, default: null },
            grade: { type: String, default: null },
            coveragePercent: { type: Number, default: null },
            staleCount: { type: Number, default: null },
            driftCount: { type: Number, default: null },
            lastComputedAt: { type: Date, default: null },
        },
        initialScanStatus: {
            status: {
                type: String,
                enum: ["idle", "pending", "running", "complete", "error"],
                default: "idle",
            },
            progress: { type: Number, default: 0 },
            phase: { type: String, default: null },
            startedAt: { type: Date, default: null },
            completedAt: { type: Date, default: null },
            error: { type: String, default: null },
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
