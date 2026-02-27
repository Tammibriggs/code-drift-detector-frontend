"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, FileText, Plus, Check, Sparkles } from "lucide-react";

export interface DocPageInfo {
    id: string;
    path: string;
    title: string;
    confidence: "high" | "medium" | "low";
    isImported?: boolean; // True if user manually added this page
}

interface DocPageSwitcherProps {
    docPages: DocPageInfo[];
    activePageId: string;
    onPageChange: (pageId: string) => void;
    onImportPage: () => void;
}

// Confidence indicator dot colors
const CONFIDENCE_DOT = {
    high: "bg-emerald-500",
    medium: "bg-yellow-500",
    low: "bg-rose-500",
};

const DocPageSwitcher: React.FC<DocPageSwitcherProps> = ({
    docPages,
    activePageId,
    onPageChange,
    onImportPage,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const activePage = docPages.find((p) => p.id === activePageId);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Trigger button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors max-w-[220px]"
            >
                <FileText className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{activePage?.title || "Select page"}</span>
                {docPages.length > 1 && (
                    <span className="shrink-0 text-[10px] text-slate-400 bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded-full">
                        {docPages.length}
                    </span>
                )}
                <ChevronDown className={`w-3 h-3 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {/* Dropdown menu */}
            {isOpen && (
                <div className="absolute top-full left-0 mt-1 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-50 overflow-hidden">
                    {/* Header */}
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Impacted Doc Pages
                        </p>
                    </div>

                    {/* System-detected pages */}
                    <div className="max-h-56 overflow-y-auto py-1">
                        {docPages.map((page) => (
                            <button
                                key={page.id}
                                onClick={() => {
                                    onPageChange(page.id);
                                    setIsOpen(false);
                                }}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors ${page.id === activePageId
                                    ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400"
                                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                    }`}
                            >
                                {/* Confidence dot */}
                                <span className={`w-2 h-2 rounded-full shrink-0 ${CONFIDENCE_DOT[page.confidence]}`} />

                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium truncate">{page.title}</p>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono truncate">
                                        {page.path}
                                    </p>
                                </div>

                                {/* Badges */}
                                <div className="flex items-center gap-1.5 shrink-0">
                                    {page.isImported && (
                                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-medium">
                                            added
                                        </span>
                                    )}
                                    {!page.isImported && (
                                        <div title="AI detected">
                                            <Sparkles className="w-3 h-3 text-slate-300 dark:text-slate-600" />
                                        </div>
                                    )}
                                    {page.id === activePageId && (
                                        <Check className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                    )}
                                </div>
                            </button>
                        ))}
                    </div>

                    {/* Add page action */}
                    <div className="border-t border-slate-100 dark:border-slate-800 p-1">
                        <button
                            onClick={() => {
                                onImportPage();
                                setIsOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add documentation page
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocPageSwitcher;
