// Shared types for Traceability Link features used across
// MarkdownEditor, MarkdownPreview, and DraftEditorPage.

export interface TraceabilityLinkData {
    id: string;
    rawText: string;
    resolvedEntityName?: string;
    resolvedEntityType?: string;
    isStale: boolean;
    creationMethod: "auto_extracted" | "manual";
}
