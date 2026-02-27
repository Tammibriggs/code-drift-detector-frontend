"use client";

import React from "react";
import {
    ArrowLeft,
    Save,
    GitPullRequest,
    XCircle,
    Sparkles,
    Eye,
    Pencil,
    PanelRightOpen,
    PanelRightClose,
} from "lucide-react";
import Button from "@/components/Button";
import DocPageSwitcher, { DocPageInfo } from "@/components/dashboard/draft-editor/DocPageSwitcher";

// Status badge styling
const STATUS_STYLES: Record<string, string> = {
    draft_agent: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
    human_edited: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400",
    rejected: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400",
    pr_created: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400",
};

// Human-readable status labels
const STATUS_LABELS: Record<string, string> = {
    draft_agent: "AI Draft",
    human_edited: "Edited",
    rejected: "Rejected",
    pr_created: "PR Created",
};

interface DraftEditorToolbarProps {
    title: string;
    status: string;
    mode: "review" | "edit";
    isClaimsPanelOpen: boolean;
    docPages: DocPageInfo[];
    activePageId: string;
    onBack: () => void;
    onModeChange: (mode: "review" | "edit") => void;
    onToggleClaimsPanel: () => void;
    onSave: () => void;
    onCreatePr: () => void;
    onReject: () => void;
    onPageChange: (pageId: string) => void;
    onImportPage: () => void;
}

const DraftEditorToolbar: React.FC<DraftEditorToolbarProps> = ({
    title,
    status,
    mode,
    isClaimsPanelOpen,
    docPages,
    activePageId,
    onBack,
    onModeChange,
    onToggleClaimsPanel,
    onSave,
    onCreatePr,
    onReject,
    onPageChange,
    onImportPage,
}) => {
    return (
        <div className="flex items-center justify-between gap-4 px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0 h-16">
            {/* Left section — back button + title + status */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                    onClick={onBack}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                    title="Back to dashboard"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>

                <div className="min-w-0">
                    <h1 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {title}
                    </h1>
                    <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-md text-[10px] font-semibold ${STATUS_STYLES[status] || STATUS_STYLES.draft_agent}`}>
                        {STATUS_LABELS[status] || status}
                    </span>
                </div>
            </div>

            {/* Center section — page switcher and mode toggle */}
            <div className="flex items-center gap-4 flex-none">
                <DocPageSwitcher
                    docPages={docPages}
                    activePageId={activePageId}
                    onPageChange={onPageChange}
                    onImportPage={onImportPage}
                />

                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />

                <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 shrink-0">
                    <button
                        onClick={() => onModeChange("review")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode === "review"
                            ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                            }`}
                    >
                        <Eye className="w-3.5 h-3.5" />
                        Review
                    </button>
                    <button
                        onClick={() => onModeChange("edit")}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode === "edit"
                            ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                            : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                            }`}
                    >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                    </button>
                </div>
            </div>

            {/* Right section — actions */}
            <div className="flex items-center justify-end gap-2 flex-1">
                {/* Toggle claims panel */}
                <button
                    onClick={onToggleClaimsPanel}
                    className={`p-2 rounded-lg transition-colors ${isClaimsPanelOpen
                        ? "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10"
                        : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                    title={isClaimsPanelOpen ? "Hide claims panel" : "Show claims panel"}
                >
                    {isClaimsPanelOpen ? (
                        <PanelRightClose className="w-4 h-4" />
                    ) : (
                        <PanelRightOpen className="w-4 h-4" />
                    )}
                </button>

                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />

                <Button variant="outline" size="sm" onClick={onSave}>
                    <Save className="w-3.5 h-3.5" />
                    Save
                </Button>

                <Button variant="primary" size="sm" onClick={onCreatePr}>
                    <GitPullRequest className="w-3.5 h-3.5" />
                    Create PR
                </Button>

                <button
                    onClick={onReject}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    title="Reject draft"
                >
                    <XCircle className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default DraftEditorToolbar;
