"use client";

import React, { useState, useEffect } from "react";
import {
    X,
    FolderOpen,
    BookOpen,
    Code,
    ChevronDown,
    Plus,
    Trash2,
    Loader2
} from "lucide-react";
import Button from "@/components/Button";
import axios from "axios";
import SearchableSelect from "@/components/SearchableSelect";
import MultiPathSelector from "@/components/MultiPathSelector";

type DocTargetConfig = {
    repoName: string;
    docsDirectory?: string;
    docsBranch?: string;
};

type RepoConfig = {
    id: string;
    name: string;
    docsLocation: "same" | "different";
    sourceBranch: string;
    excludedPaths: string[];
    targetConfigs: DocTargetConfig[];
};

interface RepoConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    repoName: string;
}

export default function RepoConfigModal({ isOpen, onClose, repoName }: RepoConfigModalProps) {
    // Local mock state to power the UI for the prototype
    const [config, setConfig] = useState<RepoConfig>({
        id: "mock-1",
        name: repoName,
        docsLocation: "different",
        sourceBranch: "develop",
        excludedPaths: [],
        targetConfigs: [
            {
                repoName: "acme-corp/docs-site",
                docsBranch: "develop"
            }
        ]
    });

    // Reset state when repoName changes
    useEffect(() => {
        setConfig(prev => ({ ...prev, name: repoName }));
    }, [repoName]);

    const availableDocsRepos = ["acme-corp/internal-wiki", "acme-corp/public-api-docs", "acme-corp/developer-portal"];

    const [isSaving, setIsSaving] = useState(false);

    const updateTargetField = (targetRepoName: string, field: "docsDirectory" | "docsBranch", value: string) => {
        setConfig(prev => ({
            ...prev,
            targetConfigs: prev.targetConfigs.map(tc =>
                tc.repoName === targetRepoName
                    ? { ...tc, [field]: value }
                    : tc
            )
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await axios.post("/api/repos/mapping", {
                repos: [{
                    ...config,
                    selected: true // Mark as selected so the API processes it
                }]
            });
            onClose();
        } catch (error) {
            console.error("Error saving mapping:", error);
            alert("Failed to save configuration.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/40 dark:bg-slate-900/80 z-50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <Code className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Configure Resource</h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">{repoName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body scrollable area */}
                <div className="p-6 overflow-y-auto flex-1 space-y-6">
                    <div className="space-y-6">
                        {/* Source Code Section */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Source Code</span>
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">
                                        Source Code Branch
                                    </label>
                                    <SearchableSelect
                                        value={config.sourceBranch}
                                        onChange={(val) => setConfig({ ...config, sourceBranch: val })}
                                        placeholder="develop"
                                        repoFullName={repoName}
                                        type="branch"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">
                                        Excluded Paths <span className="text-[10px] opacity-70 font-normal lowercase">(Optional)</span>
                                    </label>
                                    <MultiPathSelector
                                        paths={config.excludedPaths}
                                        onChange={(val) => setConfig({ ...config, excludedPaths: val })}
                                        repoFullName={repoName}
                                        placeholder="e.g. vendor/, internal/"
                                        helperText="Paths to exclude from entity extraction (tests, assets, internal utilities)"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Documentation Section */}
                        <div className="space-y-4 pt-2">
                            <div className="flex items-center gap-2">
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documentation</span>
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">
                                    Documentation Location
                                </label>
                                <div className="flex p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl w-fit">
                                    <button
                                        onClick={() => {
                                            if (config.docsLocation === "same") return;
                                            setConfig(prev => ({
                                                ...prev,
                                                docsLocation: "same",
                                                targetConfigs: [{ repoName: prev.name, docsDirectory: "docs/latest" }]
                                            }));
                                        }}
                                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${config.docsLocation === "same"
                                            ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm"
                                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                            }`}
                                    >
                                        <FolderOpen className="w-3.5 h-3.5" />
                                        Same Repo
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (config.docsLocation === "different") return;
                                            setConfig(prev => ({ ...prev, docsLocation: "different", targetConfigs: [] }));
                                        }}
                                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 ${config.docsLocation === "different"
                                            ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm"
                                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                            }`}
                                    >
                                        <BookOpen className="w-3.5 h-3.5" />
                                        Different Repo
                                    </button>
                                </div>
                            </div>

                            {/* "Same Repo" setup */}
                            {config.docsLocation === "same" && (
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider mb-2">
                                        Docs Directory
                                    </label>
                                    <SearchableSelect
                                        value={config.targetConfigs[0]?.docsDirectory || ""}
                                        onChange={(val) => updateTargetField(config.targetConfigs[0]?.repoName, "docsDirectory", val)}
                                        placeholder="e.g. docs/latest"
                                        repoFullName={repoName}
                                        type="folder"
                                    />
                                </div>
                            )}

                            {/* "Different Repo" Selection logic */}
                            {config.docsLocation === "different" && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider mb-2">
                                            Mapped Targets
                                        </label>
                                        <div className="relative">
                                            <select
                                                value=""
                                                onChange={(e) => {
                                                    const selectedRepo = e.target.value;
                                                    if (!selectedRepo || config.targetConfigs.some(tc => tc.repoName === selectedRepo)) return;
                                                    setConfig(prev => ({
                                                        ...prev,
                                                        targetConfigs: [...prev.targetConfigs, { repoName: selectedRepo, docsBranch: "develop" }]
                                                    }));
                                                }}
                                                className="w-full appearance-none px-4 py-2.5 pr-10 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all cursor-pointer font-medium"
                                            >
                                                <option value="">+ Add a documentation target...</option>
                                                {availableDocsRepos
                                                    .filter(name => !config.targetConfigs.some(tc => tc.repoName === name))
                                                    .map((name) => (
                                                        <option key={name} value={name}>{name}</option>
                                                    ))
                                                }
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Target rows for multi-repo */}
                                    <div className="space-y-3">
                                        {config.targetConfigs.map((tc) => (
                                            <div key={tc.repoName} className="flex flex-col sm:flex-row sm:items-center gap-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                                                <div className="flex-1 min-w-0 flex items-center gap-3">
                                                    <BookOpen className="w-4 h-4 text-blue-500 shrink-0" />
                                                    <p className="text-[11px] font-bold text-slate-900 dark:text-white truncate uppercase tracking-wider">
                                                        {tc.repoName}
                                                    </p>
                                                </div>
                                                <div className="w-full sm:w-48">
                                                    <SearchableSelect
                                                        value={tc.docsBranch || ""}
                                                        onChange={(val) => updateTargetField(tc.repoName, "docsBranch", val)}
                                                        placeholder="develop"
                                                        repoFullName={tc.repoName}
                                                        type="branch"
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => setConfig(prev => ({
                                                        ...prev,
                                                        targetConfigs: prev.targetConfigs.filter(t => t.repoName !== tc.repoName)
                                                    }))}
                                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Saving...
                            </>
                        ) : (
                            "Save Configuration"
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
