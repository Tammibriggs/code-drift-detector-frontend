import mongoose, { Schema, Document, Types } from "mongoose";

export interface IDocPage extends Document {
    projectId: Types.ObjectId;
    docsRepoId: Types.ObjectId;
    path: string; // Relative path in the repo, e.g., "docs/api/users.md"
    title: string;
    contentHash: string; // Used to detect if the page actually changed upstream
    textContent: string; // The raw markdown text (could be big, but necessary for keyword/semantic search without external vector DB for MVP)
    headings: string[];
    codeBlockLanguages: string[];
    lastSyncedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const docPageSchema = new Schema<IDocPage>(
    {
        projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
        docsRepoId: { type: Schema.Types.ObjectId, ref: "Repository", required: true },
        path: { type: String, required: true },
        title: { type: String, default: "" },
        contentHash: { type: String, required: true },
        textContent: { type: String, default: "" },
        headings: { type: [String], default: [] },
        codeBlockLanguages: { type: [String], default: [] },
        lastSyncedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

// Unique combination of repo and path
docPageSchema.index({ docsRepoId: 1, path: 1 }, { unique: true });
docPageSchema.index({ projectId: 1 });
// Create a text index on title and textContent for simple keyword searching
docPageSchema.index({ title: "text", textContent: "text" });

const DocPage =
    mongoose.models.DocPage || mongoose.model<IDocPage>("DocPage", docPageSchema);

export default DocPage;
