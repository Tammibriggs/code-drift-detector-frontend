"use client";

import React from "react";
import { ExternalLink, FileCode, GitPullRequest, MessageSquare, FileText } from "lucide-react";

// Type badge styles for each evidence type
const TYPE_STYLES: Record<string, { label: string; color: string; icon: React.ElementType }> = {
    diff: {
        label: "Diff",
        color: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400",
        icon: GitPullRequest,
    },
    source_code: {
        label: "Source Code",
        color: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400",
        icon: FileCode,
    },
    ticket: {
        label: "Ticket",
        color: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400",
        icon: MessageSquare,
    },
    pr_metadata: {
        label: "PR Metadata",
        color: "bg-slate-100 text-slate-700 dark:bg-slate-600/30 dark:text-slate-300",
        icon: FileText,
    },
};

export interface EvidenceCardProps {
    type: "diff" | "source_code" | "ticket" | "pr_metadata";
    content: string;
    filePath: string | null;
    sourceLink: string | null;
}

const EvidenceCard: React.FC<EvidenceCardProps> = ({ type, content, filePath, sourceLink }) => {
    const typeInfo = TYPE_STYLES[type] || TYPE_STYLES.pr_metadata;
    const TypeIcon = typeInfo.icon;

    return (
        <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3 space-y-2">
            {/* Evidence type badge */}
            <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium ${typeInfo.color}`}>
                    <TypeIcon className="w-3 h-3" />
                    {typeInfo.label}
                </span>

                {sourceLink && (
                    <a
                        href={sourceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                        View Source
                        <ExternalLink className="w-3 h-3" />
                    </a>
                )}
            </div>

            {/* File path if applicable */}
            {filePath && (
                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {filePath}
                </p>
            )}

            {/* Evidence content excerpt */}
            <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words font-mono bg-white dark:bg-slate-900 rounded-md p-2 border border-slate-200 dark:border-slate-700 max-h-36 overflow-y-auto leading-relaxed">
                {content}
            </pre>
        </div>
    );
};

export default EvidenceCard;
