import mongoose, { Schema, Document, Types } from "mongoose";

export interface IOrganization extends Document {
    name: string;
    slug: string;
    vcsProvider: "github" | "gitlab" | "bitbucket";
    vcsInstallationId: string | null;
    vcsOrgLogin: string | null;
    vcsOrgAvatarUrl: string | null;
    billingEmail: string;
    plan: "free" | "pro" | "enterprise";
    ownerId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        vcsProvider: { type: String, enum: ["github", "gitlab", "bitbucket"], default: "github" },
        vcsInstallationId: { type: String, default: null },
        vcsOrgLogin: { type: String, default: null },
        vcsOrgAvatarUrl: { type: String, default: null },
        billingEmail: { type: String, required: true },
        plan: { type: String, enum: ["free", "pro", "enterprise"], default: "free" },
        ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

// organizationSchema.index({ slug: 1 }); (Removed because unique: true on the field creates this)
organizationSchema.index({ ownerId: 1 });
organizationSchema.index({ vcsInstallationId: 1 });

const Organization =
    mongoose.models.Organization ||
    mongoose.model<IOrganization>("Organization", organizationSchema);

export default Organization;
