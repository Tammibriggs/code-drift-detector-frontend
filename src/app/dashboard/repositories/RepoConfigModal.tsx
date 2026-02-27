"use client";

import React, { useState, useEffect } from "react";
import {
    X,
    FolderOpen,
    BookOpen,
    Code,
    ChevronDown,
    Plus,
    Trash2
} from "lucide-react";
import Button from "@/components/Button";

type VersioningStrategy = "single" | "branch" | "directory" | "";

type DocTargetConfig = {
    repoName: string;
    versionStrategy: VersioningStrategy;
    sourceVersionName?: string;
    targetVersionName?: string;
    watchedPaths: string[];
};

type RepoConfig = {
    id: string;
    name: string;
    docsLocation: "same" | "different";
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
        targetConfigs: [
            {
                repoName: "acme-corp/docs-site",
                versionStrategy: "branch",
                sourceVersionName: "main",
                targetVersionName: "v1",
                watchedPaths: ["/src/api", "/lib/core"]
            }
        ]
    });

    // Reset state when repoName changes
    useEffect(() => {
        setConfig(prev => ({ ...prev, name: repoName }));
    }, [repoName]);

    const [newPath, setNewPath] = useState<Record<string, string>>({}); // targetRepoName -> string

    if (!isOpen) return null;

    const availableDocsRepos = ["acme-corp/internal-wiki", "acme-corp/public-api-docs", "acme-corp/developer-portal"];

    const addSurfacePath = (targetRepoName: string) => {
        const path = newPath[targetRepoName]?.trim();
        if (!path) return;

        setConfig(prev => ({
            ...prev,
            targetConfigs: prev.targetConfigs.map(tc =>
                tc.repoName === targetRepoName
                    ? { ...tc, watchedPaths: [...tc.watchedPaths, path] }
                    : tc
            )
        }));

        setNewPath(prev => ({ ...prev, [targetRepoName]: "" }));
    };

    const removeSurfacePath = (targetRepoName: string, pathIndex: number) => {
        setConfig(prev => ({
            ...prev,
            targetConfigs: prev.targetConfigs.map(tc =>
                tc.repoName === targetRepoName
                    ? { ...tc, watchedPaths: tc.watchedPaths.filter((_, i) => i !== pathIndex) }
                    : tc
            )
        }));
    };

    const updateTargetVersion = (targetRepoName: string, strategy: VersioningStrategy) => {
        setConfig(prev => ({
            ...prev,
            targetConfigs: prev.targetConfigs.map(tc =>
                tc.repoName === targetRepoName
                    ? { ...tc, versionStrategy: strategy }
                    : tc
            )
        }));
    };

    const updateVersionNames = (targetRepoName: string, field: "sourceVersionName" | "targetVersionName", value: string) => {
        setConfig(prev => ({
            ...prev,
            targetConfigs: prev.targetConfigs.map(tc =>
                tc.repoName === targetRepoName
                    ? { ...tc, [field]: value }
                    : tc
            )
        }));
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

                    {/* Docs Location Toggle */}
                    <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                            Documentation Location
                        </label>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setConfig(prev => ({
                                    ...prev,
                                    docsLocation: "same",
                                    targetConfigs: [{ repoName: prev.name, versionStrategy: "", watchedPaths: [] }]
                                }))}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${config.docsLocation === "same"
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    }`}
                            >
                                <FolderOpen className="w-4 h-4" />
                                Documentation lives in this repo
                            </button>
                            <button
                                onClick={() => setConfig(prev => ({ ...prev, docsLocation: "different", targetConfigs: [] }))}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all cursor-pointer ${config.docsLocation === "different"
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                    }`}
                            >
                                <BookOpen className="w-4 h-4" />
                                Documentation is in other repos
                            </button>
                        </div>
                    </div>

                    {/* Dropdown to add docs repos if "different" */}
                    {config.docsLocation === "different" && (
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                Mapped Targets
                            </label>
                            <p className="text-xs text-slate-500 mb-3">Add repositories where documentation should be synced when code in <code className="text-slate-700 dark:text-slate-300">{repoName}</code> changes.</p>

                            <div className="relative mb-4">
                                <select
                                    value=""
                                    onChange={(e) => {
                                        const selectedRepo = e.target.value;
                                        if (!selectedRepo || config.targetConfigs.some(tc => tc.repoName === selectedRepo)) return;
                                        setConfig(prev => ({
                                            ...prev,
                                            targetConfigs: [...prev.targetConfigs, { repoName: selectedRepo, versionStrategy: "", watchedPaths: [] }]
                                        }));
                                    }}
                                    className="w-full appearance-none px-4 py-2.5 pr-10 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all cursor-pointer"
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
                    )}

                    {/* Target Configurations List */}
                    {config.targetConfigs.length > 0 && (
                        <div className="space-y-4">
                            {config.targetConfigs.map((targetConfig) => (
                                <div key={targetConfig.repoName} className="bg-slate-50 dark:bg-slate-800/30 rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col gap-5">

                                    {/* Target Header */}
                                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg flex items-center justify-center">
                                                <BookOpen className="w-4 h-4" />
                                            </div>
                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                {config.docsLocation === "same" ? "This repository" : targetConfig.repoName}
                                            </span>
                                        </div>
                                        {config.docsLocation === "different" && (
                                            <button
                                                onClick={() => {
                                                    setConfig(prev => ({
                                                        ...prev,
                                                        targetConfigs: prev.targetConfigs.filter(tc => tc.repoName !== targetConfig.repoName)
                                                    }));
                                                }}
                                                className="text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 p-1.5 rounded-md transition-colors"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Versioning Strategy */}
                                    <div>
                                        <div className="flex text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5 items-center justify-between">
                                            <span>Versioning Strategy <span className="text-red-500">*</span></span>
                                            {!targetConfig.versionStrategy && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">Required</span>}
                                        </div>
                                        <div className="relative">
                                            <select
                                                value={targetConfig.versionStrategy}
                                                onChange={(e) => updateTargetVersion(targetConfig.repoName, e.target.value as VersioningStrategy)}
                                                className={`w-full appearance-none px-3 py-2 pr-10 bg-white dark:bg-slate-900 border rounded-lg text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all cursor-pointer ${!targetConfig.versionStrategy ? "border-amber-300 dark:border-amber-500/50" : "border-slate-200 dark:border-slate-700"
                                                    }`}
                                            >
                                                <option value="" disabled>Select a strategy...</option>
                                                <option value="single">Single Version (No versioning)</option>
                                                <option value="branch">Branch-based Versioning</option>
                                                <option value="directory">Directory-based Versioning</option>
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                        </div>
                                    </div>

                                    {/* Conditional Version Inputs */}
                                    {(targetConfig.versionStrategy === "branch" || targetConfig.versionStrategy === "directory") && (
                                        <div className="grid grid-cols-2 gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-sm">
                                            <div>
                                                <div className="flex text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 items-center justify-between">
                                                    <span>Source Code Branch</span>
                                                    {!targetConfig.sourceVersionName && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">Required</span>}
                                                </div>
                                                <input
                                                    type="text"
                                                    value={targetConfig.sourceVersionName || ""}
                                                    onChange={(e) => updateVersionNames(targetConfig.repoName, "sourceVersionName", e.target.value)}
                                                    placeholder={targetConfig.versionStrategy === "branch" ? "release/v2" : "main"}
                                                    className={`w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all ${!targetConfig.sourceVersionName ? "border-amber-300 dark:border-amber-500/50" : "border-slate-200 dark:border-slate-700"
                                                        }`}
                                                />
                                            </div>
                                            <div>
                                                <div className="flex text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 items-center justify-between">
                                                    <span>Target Docs {targetConfig.versionStrategy === "branch" ? "Branch" : "Directory"}</span>
                                                    {!targetConfig.targetVersionName && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">Required</span>}
                                                </div>
                                                <input
                                                    type="text"
                                                    value={targetConfig.targetVersionName || ""}
                                                    onChange={(e) => updateVersionNames(targetConfig.repoName, "targetVersionName", e.target.value)}
                                                    placeholder={targetConfig.versionStrategy === "branch" ? "v2" : "/docs/v2"}
                                                    className={`w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all ${!targetConfig.targetVersionName ? "border-amber-300 dark:border-amber-500/50" : "border-slate-200 dark:border-slate-700"
                                                        }`}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Watched Code Paths */}
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                                            Watched Code Paths (Trigger Paths)
                                        </label>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                                            Specify which paths in <code className="text-slate-700 dark:text-slate-300 font-mono">{config.name}</code> should trigger updates for <code className="text-slate-700 dark:text-slate-300 font-mono">{targetConfig.repoName}</code>.
                                        </p>

                                        {/* Path Input */}
                                        <div className="flex gap-2 mb-3">
                                            <input
                                                type="text"
                                                placeholder="e.g. /src/core"
                                                value={newPath[targetConfig.repoName] || ""}
                                                onChange={(e) => setNewPath({ ...newPath, [targetConfig.repoName]: e.target.value })}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        addSurfacePath(targetConfig.repoName);
                                                    }
                                                }}
                                                className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                                            />
                                            <Button
                                                variant="outline"
                                                onClick={() => addSurfacePath(targetConfig.repoName)}
                                                className="px-3"
                                                disabled={!newPath[targetConfig.repoName]?.trim()}
                                            >
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>

                                        {/* Path List */}
                                        {targetConfig.watchedPaths.length > 0 ? (
                                            <div className="flex flex-wrap gap-2">
                                                {targetConfig.watchedPaths.map((path, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-mono text-slate-700 dark:text-slate-300 shadow-sm"
                                                    >
                                                        {path}
                                                        <button
                                                            onClick={() => removeSurfacePath(targetConfig.repoName, idx)}
                                                            className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-400 hover:text-red-500 transition-colors"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 p-3 rounded-lg border border-amber-200 dark:border-amber-500/20">
                                                No paths configured. All PRs to <span className="font-mono">{targetConfig.sourceVersionName || config.name}</span> will trigger updates for {targetConfig.repoName}.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={onClose}>
                        Save Configuration
                    </Button>
                </div>

            </div>
        </div>
    );
}
