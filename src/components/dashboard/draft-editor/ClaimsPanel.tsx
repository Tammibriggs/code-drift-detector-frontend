"use client";

import React, { useState } from "react";
import {
    Check,
    X,
    ChevronDown,
    ChevronUp,
    Brain,
} from "lucide-react";
import EvidenceCard from "@/components/dashboard/draft-editor/EvidenceCard";

// Confidence badge color mapping
const CONFIDENCE_STYLES = {
    high: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30",
    medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30",
    low: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-rose-200 dark:border-rose-500/30",
};

// Status indicator styles
const STATUS_STYLES = {
    pending: "border-l-slate-300 dark:border-l-slate-600",
    accepted: "border-l-emerald-500 dark:border-l-emerald-400",
    rejected: "border-l-rose-500 dark:border-l-rose-400",
};

export interface ClaimData {
    id: string;
    statement: string;
    confidence: "high" | "medium" | "low";
    startLine: number;
    endLine: number;
    suggestedText: string;
    originalText: string;
    status: "pending" | "accepted" | "rejected";
    evidence: {
        type: "diff" | "source_code" | "ticket" | "pr_metadata";
        content: string;
        filePath: string | null;
        sourceLink: string | null;
    };
}

interface ClaimsPanelProps {
    claims: ClaimData[];
    aiTraceLog: string;
    onAcceptClaim: (claimId: string) => void;
    onRejectClaim: (claimId: string) => void;
    onClaimClick: (claimId: string) => void;
    activeClaim: string | null;
}

const ClaimsPanel: React.FC<ClaimsPanelProps> = ({
    claims,
    aiTraceLog,
    onAcceptClaim,
    onRejectClaim,
    onClaimClick,
    activeClaim,
}) => {
    const [expandedClaims, setExpandedClaims] = useState<Set<string>>(new Set());
    const [showTraceLog, setShowTraceLog] = useState(false);

    // Toggle evidence visibility for a claim
    const toggleExpand = (claimId: string) => {
        setExpandedClaims((prev) => {
            const next = new Set(prev);
            if (next.has(claimId)) {
                next.delete(claimId);
            } else {
                next.add(claimId);
            }
            return next;
        });
    };

    // Count claims by status for the summary
    const pendingCount = claims.filter((c) => c.status === "pending").length;
    const acceptedCount = claims.filter((c) => c.status === "accepted").length;
    const rejectedCount = claims.filter((c) => c.status === "rejected").length;

    return (
        <div className="flex flex-col h-full">
            {/* Panel header with claim summary */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 shrink-0">
                <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                    Claims & Evidence
                </h3>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{pendingCount} pending</span>
                    <span className="text-emerald-600 dark:text-emerald-400">{acceptedCount} accepted</span>
                    <span className="text-rose-600 dark:text-rose-400">{rejectedCount} rejected</span>
                </div>
            </div>

            {/* Scrollable claims list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {claims.map((claim) => {
                    const isExpanded = expandedClaims.has(claim.id);
                    const isActive = activeClaim === claim.id;

                    return (
                        <div
                            key={claim.id}
                            className={`
                                rounded-lg border border-slate-200 dark:border-slate-700 
                                border-l-4 ${STATUS_STYLES[claim.status]}
                                bg-white dark:bg-slate-800/50
                                transition-all duration-200
                                ${isActive ? "ring-2 ring-blue-500/50" : ""}
                                ${claim.status === "rejected" ? "opacity-60" : ""}
                            `}
                        >
                            {/* Claim header — clickable to scroll to editor line */}
                            <button
                                onClick={() => onClaimClick(claim.id)}
                                className="w-full text-left p-3 pb-1"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug flex-1">
                                        {claim.statement}
                                    </p>
                                    <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${CONFIDENCE_STYLES[claim.confidence]}`}>
                                        {claim.confidence}
                                    </span>
                                </div>
                                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 font-mono">
                                    Lines {claim.startLine}–{claim.endLine}
                                </p>
                            </button>

                            {/* Action bar — accept/reject and expand toggle */}
                            <div className="flex items-center justify-between px-3 py-1.5 border-t border-slate-100 dark:border-slate-700/50">
                                <div className="flex items-center gap-1">
                                    {claim.status === "pending" ? (
                                        <>
                                            <button
                                                onClick={() => onAcceptClaim(claim.id)}
                                                className="p-1 rounded-md text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-colors"
                                                title="Accept claim"
                                            >
                                                <Check className="w-3.5 h-3.5" />
                                            </button>
                                            <button
                                                onClick={() => onRejectClaim(claim.id)}
                                                className="p-1 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                                                title="Reject claim"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </>
                                    ) : (
                                        <span className={`text-[10px] font-medium ${claim.status === "accepted" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                                            {claim.status === "accepted" ? "Accepted" : "Rejected"}
                                        </span>
                                    )}
                                </div>

                                <button
                                    onClick={() => toggleExpand(claim.id)}
                                    className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 transition-colors"
                                >
                                    Evidence
                                    {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                </button>
                            </div>

                            {/* Expandable evidence section */}
                            {isExpanded && (
                                <div className="px-3 pb-3">
                                    <EvidenceCard
                                        type={claim.evidence.type}
                                        content={claim.evidence.content}
                                        filePath={claim.evidence.filePath}
                                        sourceLink={claim.evidence.sourceLink}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* AI trace log — collapsible at bottom */}
            <div className="border-t border-slate-200 dark:border-slate-700 shrink-0">
                <button
                    onClick={() => setShowTraceLog(!showTraceLog)}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                    <span className="flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        AI Reasoning Trace
                    </span>
                    {showTraceLog ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showTraceLog && (
                    <div className="px-4 pb-3 max-h-48 overflow-y-auto">
                        <pre className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap font-mono leading-relaxed bg-slate-50 dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-700">
                            {aiTraceLog}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ClaimsPanel;
