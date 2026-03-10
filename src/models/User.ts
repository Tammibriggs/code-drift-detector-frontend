import mongoose, { Schema, Document, Types } from "mongoose";

export interface IUser extends Document {
    name: string;
    email: string;
    image: string | null;
    googleId: string | null;
    vcsProvider: "github" | "gitlab" | "bitbucket" | null;
    vcsId: string | null;
    vcsLogin: string | null;
    vcsAccessToken: string | null;
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true },
        image: { type: String, default: null },
        googleId: { type: String, default: null },
        vcsProvider: { type: String, enum: ["github", "gitlab", "bitbucket"], default: null },
        vcsId: { type: String, default: null },
        vcsLogin: { type: String, default: null },
        vcsAccessToken: { type: String, default: null },
    },
    { timestamps: true }
);

// userSchema.index({ email: 1 }); (Removed because unique: true on the field creates this)
userSchema.index({ googleId: 1 }, { sparse: true });
userSchema.index({ vcsId: 1 }, { sparse: true });

const User = mongoose.models.User || mongoose.model<IUser>("User", userSchema);

export default User;
