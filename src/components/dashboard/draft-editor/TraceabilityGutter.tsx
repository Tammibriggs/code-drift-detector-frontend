"use client";

import React from "react";
import { Link2, AlertTriangle, User } from "lucide-react";
import { TraceabilityLinkData } from "@/types/traceability";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// ─── Code Block Link Badge (for code block headers) ───────────────────────────

interface CodeBlockLinkBadgeProps {
    matchingLinks: TraceabilityLinkData[];
}

/**
 * An icon badge placed in the code block header bar.
 * On hover, it shows a rich popover listing ALL matching traceability links
 * in the code block with their status, entity name, and creation method.
 */
export const CodeBlockLinkBadge: React.FC<CodeBlockLinkBadgeProps> = ({ matchingLinks }) => {
    const hasStale = matchingLinks.some(l => l.isStale);
    const hasActive = matchingLinks.some(l => !l.isStale);

    // Badge icon and color based on worst-severity status
    const BadgeIcon = hasStale ? AlertTriangle : Link2;
    const badgeColor = hasStale
        ? "text-amber-500 hover:bg-amber-500/10"
        : "text-indigo-500 hover:bg-indigo-500/10";

    // Group links by status for the popover
    const staleLinks = matchingLinks.filter(l => l.isStale);
    const activeLinks = matchingLinks.filter(l => !l.isStale);

    return (
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <button
                        className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-colors cursor-pointer ${badgeColor}`}
                    >
                        <BadgeIcon className="w-3 h-3" />
                        <span>{matchingLinks.length}</span>
                        {/* Show both indicators if mixed */}
                        {hasStale && hasActive && (
                            <Link2 className="w-3 h-3 text-indigo-500 -ml-0.5" />
                        )}
                    </button>
                </TooltipTrigger>

                <TooltipContent
                    side="bottom"
                    align="end"
                    className="p-0 border-none bg-transparent! shadow-2xl z-50 min-w-[280px] max-w-[360px]"
                >
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden text-slate-900 dark:text-slate-100">
                        {/* Popover header */}
                        <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80">
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                                Traceability Links ({matchingLinks.length})
                            </div>
                        </div>

                        {/* Links list */}
                        <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700">
                            {/* Stale links section */}
                            {staleLinks.length > 0 && (
                                <div>
                                    <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30">
                                        <AlertTriangle className="w-3 h-3 inline mr-1 -mt-px" />
                                        Stale ({staleLinks.length})
                                    </div>
                                    {staleLinks.map((link) => (
                                        <LinkRow key={link.id} link={link} />
                                    ))}
                                </div>
                            )}
                            {/* Active links section */}
                            {activeLinks.length > 0 && (
                                <div>
                                    <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30">
                                        <Link2 className="w-3 h-3 inline mr-1 -mt-px" />
                                        Active ({activeLinks.length})
                                    </div>
                                    {activeLinks.map((link) => (
                                        <LinkRow key={link.id} link={link} />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

// ─── Single Link Row (used inside the CodeBlockLinkBadge popover) ─────────────

const LinkRow: React.FC<{ link: TraceabilityLinkData }> = ({ link }) => (
    <div className="px-3.5 py-2 flex flex-col gap-1 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
        {/* Raw text snippet */}
        <code className="text-[11px] font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300 truncate block">
            {link.rawText}
        </code>
        {/* Entity and method on same line */}
        <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span>
                {link.resolvedEntityName ? (
                    <>→ {link.resolvedEntityName}{link.resolvedEntityType ? ` (${link.resolvedEntityType})` : ""}</>
                ) : (
                    <span className="italic">Unresolved</span>
                )}
            </span>
            <span className="flex items-center gap-1 uppercase tracking-wider">
                {link.creationMethod === "manual" ? (
                    <><User className="w-2.5 h-2.5" /> Manual</>
                ) : (
                    <><Link2 className="w-2.5 h-2.5" /> Auto</>
                )}
            </span>
        </div>
    </div>
);

// ─── Inline Code Gutter Indicator ─────────────────────────────────────────────

interface InlineCodeGutterProps {
    children: React.ReactNode;
    linkData: TraceabilityLinkData;
}

/**
 * Wraps an inline code element with a left-border gutter indicator.
 * Shows a tooltip on hover with the link details.
 */
export const InlineCodeGutter: React.FC<InlineCodeGutterProps> = ({ children, linkData }) => {
    const isStale = linkData.isStale;
    const borderColor = isStale ? "border-l-amber-500" : "border-l-indigo-500";
    const LinkIcon = isStale ? AlertTriangle : Link2;

    return (
        <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span className={`border-l-2 ${borderColor} pl-1 cursor-help transition-colors`}>
                        {children}
                    </span>
                </TooltipTrigger>
                <TooltipContent side="top" className="p-0 border-none bg-transparent! shadow-2xl z-50">
                    <div className={`
                        rounded-lg px-3 py-2.5 text-xs max-w-[280px] border shadow-xl
                        ${isStale
                            ? "bg-amber-50 dark:bg-amber-950/90 border-amber-200 dark:border-amber-800"
                            : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                        }
                    `}>
                        {/* Header */}
                        <div className="flex items-center gap-1.5 mb-1.5 font-semibold text-[13px] text-slate-900 dark:text-slate-100">
                            <LinkIcon className={`w-3.5 h-3.5 ${isStale ? "text-amber-500" : "text-indigo-500"}`} />
                            <span className={isStale ? "text-amber-700 dark:text-amber-300" : "text-slate-800 dark:text-slate-200"}>
                                {isStale ? "Stale Reference" : "Active Traceability Link"}
                            </span>
                        </div>

                        {/* Entity name */}
                        {linkData.resolvedEntityName && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                                Entity: <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded text-[10px] text-slate-800 dark:text-slate-200">{linkData.resolvedEntityName}</code>
                                {linkData.resolvedEntityType && <span className="ml-1 opacity-75">({linkData.resolvedEntityType})</span>}
                            </div>
                        )}

                        {/* Creation method */}
                        <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400 pt-1.5 border-t border-slate-100 dark:border-slate-700">
                            {linkData.creationMethod === "manual" ? (
                                <><User className="w-2.5 h-2.5" /> Manually Added</>
                            ) : (
                                <><Link2 className="w-2.5 h-2.5" /> Auto-Extracted</>
                            )}
                        </div>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};
