"use client";

import React, { useState } from "react";
import {
    Search,
    GitBranch,
    FolderOpen,
    ChevronDown,
    Plus,
    X,
    BookOpen,
    Code,
} from "lucide-react";

type DocsLocation = "same" | "different";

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
    description: string;
    language: string;
    selected: boolean;
    docsLocation: DocsLocation;
    targetConfigs: DocTargetConfig[];
};

const MOCK_REPOS: RepoConfig[] = [
    {
        id: "1",
        name: "acme-api",
        description: "Main REST API service",
        language: "TypeScript",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-api",
            versionStrategy: "",
            watchedPaths: ["/src/api"]
        }],
    },
    {
        id: "2",
        name: "acme-web",
        description: "Customer-facing web application",
        language: "TypeScript",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-web",
            versionStrategy: "",
            watchedPaths: ["/src/api"]
        }],
    },
    {
        id: "3",
        name: "acme-docs",
        description: "Documentation website (Docusaurus)",
        language: "MDX",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-docs",
            versionStrategy: "",
            watchedPaths: []
        }],
    },
    {
        id: "4",
        name: "acme-sdk-python",
        description: "Python SDK for Acme API",
        language: "Python",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-sdk-python",
            versionStrategy: "",
            watchedPaths: ["/src"]
        }],
    },
    {
        id: "5",
        name: "acme-sdk-node",
        description: "Node.js SDK for Acme API",
        language: "TypeScript",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-sdk-node",
            versionStrategy: "",
            watchedPaths: ["/src"]
        }],
    },
    {
        id: "6",
        name: "acme-infra",
        description: "Infrastructure and deployment configs",
        language: "HCL",
        selected: false,
        docsLocation: "same",
        targetConfigs: [{
            repoName: "acme-infra",
            versionStrategy: "",
            watchedPaths: []
        }],
    },
];

const LANGUAGE_COLORS: Record<string, string> = {
    TypeScript: "bg-blue-500",
    Python: "bg-yellow-500",
    MDX: "bg-orange-500",
    HCL: "bg-purple-500",
};

const StepRepoMapping = () => {
    const [repos, setRepos] = useState<RepoConfig[]>(MOCK_REPOS);
    const [searchQuery, setSearchQuery] = useState("");

    // newPath[repoId][targetRepoName] = string
    const [newPath, setNewPath] = useState<Record<string, Record<string, string>>>({});

    const filteredRepos = repos.filter((repo) =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const selectedRepos = repos.filter((r) => r.selected);

    const toggleRepo = (id: string) => {
        setRepos((prev) =>
            prev.map((r) => (r.id === id ? { ...r, selected: !r.selected } : r))
        );
    };

    const updateRepoConfig = (
        id: string,
        updates: Partial<RepoConfig>
    ) => {
        setRepos((prev) =>
            prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
        );
    };

    const addSurfacePath = (repoId: string, targetRepoName: string) => {
        const path = newPath[repoId]?.[targetRepoName]?.trim();
        if (!path) return;
        setRepos((prev) =>
            prev.map((r) =>
                r.id === repoId
                    ? {
                        ...r,
                        targetConfigs: r.targetConfigs.map(tc =>
                            tc.repoName === targetRepoName
                                ? { ...tc, watchedPaths: [...tc.watchedPaths, path] }
                                : tc
                        )
                    }
                    : r
            )
        );
        setNewPath((prev) => ({
            ...prev,
            [repoId]: {
                ...(prev[repoId] || {}),
                [targetRepoName]: ""
            }
        }));
    };

    const removeSurfacePath = (repoId: string, targetRepoName: string, pathIndex: number) => {
        setRepos((prev) =>
            prev.map((r) =>
                r.id === repoId
                    ? {
                        ...r,
                        targetConfigs: r.targetConfigs.map(tc =>
                            tc.repoName === targetRepoName
                                ? {
                                    ...tc,
                                    watchedPaths: tc.watchedPaths.filter((_, i) => i !== pathIndex)
                                }
                                : tc
                        )
                    }
                    : r
            )
        );
    };

    const updateTargetVersion = (repoId: string, targetRepoName: string, strategy: VersioningStrategy) => {
        setRepos((prev) =>
            prev.map((r) =>
                r.id === repoId
                    ? {
                        ...r,
                        targetConfigs: r.targetConfigs.map(tc =>
                            tc.repoName === targetRepoName
                                ? { ...tc, versionStrategy: strategy }
                                : tc
                        )
                    }
                    : r
            )
        );
    };

    const updateVersionNames = (repoId: string, targetRepoName: string, field: "sourceVersionName" | "targetVersionName", value: string) => {
        setRepos((prev) =>
            prev.map((r) =>
                r.id === repoId
                    ? {
                        ...r,
                        targetConfigs: r.targetConfigs.map(tc =>
                            tc.repoName === targetRepoName
                                ? { ...tc, [field]: value }
                                : tc
                        )
                    }
                    : r
            )
        );
    };

    const availableDocsRepos = repos
        .filter((r) => r.name.includes("docs") || r.language === "MDX")
        .map((r) => r.name);

    return (
        <div className="space-y-8">
            {/* Step Header */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Select & map your repositories
                </h2>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Choose which repositories to monitor for documentation impact. Then tell us where the documentation for each repo lives.
                </p>
            </div>

            {/* Repository Picker */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                {/* Search */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search repositories..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                        />
                    </div>
                </div>

                {/* Repo List */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/50 max-h-72 overflow-y-auto">
                    {filteredRepos.map((repo) => (
                        <button
                            key={repo.id}
                            onClick={() => toggleRepo(repo.id)}
                            className={`w-full flex items-center gap-4 px-5 py-3.5 text-left transition-colors cursor-pointer ${repo.selected
                                ? "bg-blue-50/50 dark:bg-blue-500/5"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/30"
                                }`}
                        >
                            <div
                                className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${repo.selected
                                    ? "bg-blue-600 border-blue-600"
                                    : "border-slate-300 dark:border-slate-600"
                                    }`}
                            >
                                {repo.selected && (
                                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                            </div>
                            <GitBranch className="w-4 h-4 text-slate-400 shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                    {repo.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {repo.description}
                                </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <div className={`w-2 h-2 rounded-full ${LANGUAGE_COLORS[repo.language] || "bg-slate-400"}`} />
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {repo.language}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>

                {/* Selection Count */}
                <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                            {selectedRepos.length}
                        </span>{" "}
                        repositor{selectedRepos.length === 1 ? "y" : "ies"} selected
                    </p>
                </div>
            </div>

            {/* Mapping Configuration */}
            {selectedRepos.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Documentation Mapping
                    </h3>

                    {selectedRepos.map((repo) => (
                        <div
                            key={repo.id}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-5"
                        >
                            {/* Repo Title */}
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                    <Code className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {repo.name}
                                    </p>
                                    <p className="text-xs text-slate-400">
                                        Where does documentation for this repo live?
                                    </p>
                                </div>
                            </div>

                            {/* Docs Location Toggle */}
                            <div className="flex gap-2 mb-4">
                                <button
                                    onClick={() => {
                                        updateRepoConfig(repo.id, {
                                            docsLocation: "same",
                                            // Reset target configs to point to itself
                                            targetConfigs: [{
                                                repoName: repo.name,
                                                versionStrategy: "",
                                                watchedPaths: []
                                            }]
                                        });
                                    }}
                                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${repo.docsLocation === "same"
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    <FolderOpen className="w-4 h-4" />
                                    Same repo
                                </button>
                                <button
                                    onClick={() => {
                                        updateRepoConfig(repo.id, {
                                            docsLocation: "different",
                                            targetConfigs: [] // Clear self-mapping
                                        });
                                    }}
                                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${repo.docsLocation === "different"
                                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                        }`}
                                >
                                    <BookOpen className="w-4 h-4" />
                                    Different repo
                                </button>
                            </div>

                            {/* Dropdown to add docs repos if "different" */}
                            {repo.docsLocation === "different" && (
                                <div className="mb-6">
                                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                                        Select documentation repositories (One-to-Multi supported)
                                    </label>

                                    <div className="relative">
                                        <select
                                            value=""
                                            onChange={(e) => {
                                                const selectedRepo = e.target.value;
                                                if (!selectedRepo) return;

                                                // Prevent duplicates
                                                if (repo.targetConfigs.some(tc => tc.repoName === selectedRepo)) return;

                                                updateRepoConfig(repo.id, {
                                                    targetConfigs: [
                                                        ...repo.targetConfigs,
                                                        {
                                                            repoName: selectedRepo,
                                                            versionStrategy: "",
                                                            watchedPaths: []
                                                        }
                                                    ],
                                                });
                                            }}
                                            className="w-full appearance-none px-3 py-2 pr-10 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all cursor-pointer"
                                        >
                                            <option value="">Add a repository...</option>
                                            {availableDocsRepos
                                                .filter(name => !repo.targetConfigs.some(tc => tc.repoName === name))
                                                .map((name) => (
                                                    <option key={name} value={name}>
                                                        {name}
                                                    </option>
                                                ))}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            )}

                            {/* Target Configurations List */}
                            {repo.targetConfigs.length > 0 && (
                                <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4">
                                    {repo.targetConfigs.map((targetConfig) => (
                                        <div key={targetConfig.repoName} className="bg-slate-50 dark:bg-slate-800/30 rounded-xl p-4 border border-slate-100 dark:border-slate-800 flex flex-col gap-4">

                                            {/* Target Header */}
                                            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700/50">
                                                <div className="flex items-center gap-2">
                                                    <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                    <span className="font-semibold text-slate-900 dark:text-white text-sm">
                                                        {repo.docsLocation === "same" ? "This repository" : targetConfig.repoName}
                                                    </span>
                                                </div>
                                                {repo.docsLocation === "different" && (
                                                    <button
                                                        onClick={() => {
                                                            updateRepoConfig(repo.id, {
                                                                targetConfigs: repo.targetConfigs.filter(tc => tc.repoName !== targetConfig.repoName)
                                                            });
                                                        }}
                                                        className="text-slate-400 hover:text-red-500 transition-colors"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>

                                            {/* Versioning Strategy */}
                                            <div>
                                                <label className="flex text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 items-center justify-between">
                                                    <span>Versioning Strategy <span className="text-red-500">*</span></span>
                                                    {!targetConfig.versionStrategy && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">Required</span>}
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        value={targetConfig.versionStrategy}
                                                        onChange={(e) => updateTargetVersion(repo.id, targetConfig.repoName, e.target.value as VersioningStrategy)}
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
                                                <div className="grid grid-cols-2 gap-4 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                                                    <div>
                                                        <div className="flex text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5 items-center justify-between">
                                                            <span>Source Code Branch</span>
                                                            {!targetConfig.sourceVersionName && <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium bg-amber-100 dark:bg-amber-500/20 px-1.5 py-0.5 rounded">Required</span>}
                                                        </div>
                                                        <input
                                                            type="text"
                                                            value={targetConfig.sourceVersionName || ""}
                                                            onChange={(e) => updateVersionNames(repo.id, targetConfig.repoName, "sourceVersionName", e.target.value)}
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
                                                            onChange={(e) => updateVersionNames(repo.id, targetConfig.repoName, "targetVersionName", e.target.value)}
                                                            placeholder={targetConfig.versionStrategy === "branch" ? "v2" : "/docs/v2"}
                                                            className={`w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all ${!targetConfig.targetVersionName ? "border-amber-300 dark:border-amber-500/50" : "border-slate-200 dark:border-slate-700"
                                                                }`}
                                                        />
                                                    </div>
                                                </div>
                                            )}

                                            {/* Watched Code Paths */}
                                            <div>
                                                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                                                    Watched Code Paths (Trigger Paths)
                                                </label>
                                                <div className="flex flex-wrap gap-2 mb-2">
                                                    {targetConfig.watchedPaths.map((path, index) => (
                                                        <span
                                                            key={index}
                                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 text-xs font-mono rounded-md border border-cyan-200 dark:border-cyan-500/20"
                                                        >
                                                            {path}
                                                            <button
                                                                onClick={() =>
                                                                    removeSurfacePath(repo.id, targetConfig.repoName, index)
                                                                }
                                                                className="hover:text-red-500 transition-colors cursor-pointer"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        </span>
                                                    ))}
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        value={newPath[repo.id]?.[targetConfig.repoName] || ""}
                                                        onChange={(e) =>
                                                            setNewPath((prev) => ({
                                                                ...prev,
                                                                [repo.id]: {
                                                                    ...(prev[repo.id] || {}),
                                                                    [targetConfig.repoName]: e.target.value
                                                                }
                                                            }))
                                                        }
                                                        onKeyDown={(e) => {
                                                            if (e.key === "Enter") addSurfacePath(repo.id, targetConfig.repoName);
                                                        }}
                                                        placeholder="/src/core"
                                                        className="flex-1 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                                                    />
                                                    <button
                                                        onClick={() => addSurfacePath(repo.id, targetConfig.repoName)}
                                                        className="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                                                    >
                                                        <Plus className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                                                    </button>
                                                </div>
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            )}

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StepRepoMapping;
