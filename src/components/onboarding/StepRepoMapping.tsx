"use client";

import React, { useState, useEffect } from "react";
import {
    Search,
    GitBranch,
    FolderOpen,
    ChevronDown,
    X,
    BookOpen,
    Code,
    Trash2,
    Loader2,
    RefreshCw,
    AlertCircle,
    ExternalLink,
} from "lucide-react";
import SearchableSelect from "@/components/SearchableSelect";
import MultiPathSelector from "@/components/MultiPathSelector";

type DocsLocation = "same" | "different";

export type DocTargetConfig = {
    repoName: string;
    repoId?: string;
    docsDirectory?: string;
    docsBranch?: string;
};

export type RepoConfig = {
    id: string;
    name: string;
    fullName?: string;
    defaultBranch?: string;
    description: string;
    language: string;
    selected: boolean;
    docsLocation: DocsLocation;
    sourceBranch: string;
    excludedPaths: string[];
    docsDirectory?: string;
};

const LANGUAGE_COLORS: Record<string, string> = {
    TypeScript: "bg-blue-500",
    Python: "bg-yellow-500",
    MDX: "bg-orange-500",
    HCL: "bg-purple-500",
};

interface StepRepoMappingProps {
    repos: RepoConfig[];
    setRepos: React.Dispatch<React.SetStateAction<RepoConfig[]>>;
    targetConfigs: DocTargetConfig[];
    setTargetConfigs: React.Dispatch<React.SetStateAction<DocTargetConfig[]>>;
}

const StepRepoMapping = ({ repos, setRepos, targetConfigs, setTargetConfigs }: StepRepoMappingProps) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [fetchError, setFetchError] = useState("");

    const [isSearching, setIsSearching] = useState(false);
    const [docsSearchQuery, setDocsSearchQuery] = useState("");
    const [isDocsDropdownOpen, setIsDocsDropdownOpen] = useState(false);
    const [expandedRepoId, setExpandedRepoId] = useState<string | null>(null);

    const fetchRepos = async (isRefresh = false) => {
        if (!isRefresh && repos.length > 0) {
            setIsLoading(false);
            return;
        }

        if (isRefresh) setIsSearching(true);
        else setIsLoading(true);

        try {
            const res = await fetch("/api/repos");
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Failed to fetch repositories.");
            }
            const data = await res.json();

            // Transform API response into RepoConfig objects
            const repoConfigs: RepoConfig[] = data.map((repo: any) => ({
                id: repo.id,
                name: repo.name,
                fullName: repo.fullName,
                defaultBranch: repo.defaultBranch,
                description: repo.description || "",
                language: repo.language || "Unknown",
                selected: false,
                docsLocation: "same" as DocsLocation,
                sourceBranch: repo.defaultBranch || "develop",
                excludedPaths: [],
                docsDirectory: "",
            }));

            setRepos((prev) => {
                const selected = prev.filter(r => r.selected);
                const selectedIds = new Set(selected.map(r => r.id));

                // Add matches from fresh fetch if they aren't already in the selected list
                const newRepos = repoConfigs.filter(r => !selectedIds.has(r.id));
                return [...selected, ...newRepos];
            });
            setFetchError("");
        } catch (error: any) {
            console.error("Error fetching repos:", error);
            setFetchError(error.message || "Could not load repositories.");
        } finally {
            setIsLoading(false);
            setIsSearching(false);
        }
    };

    useEffect(() => {
        fetchRepos();
    }, []);

    const handleManageAccess = () => {
        const appSlug = process.env.NEXT_PUBLIC_GITHUB_APP_SLUG;
        if (appSlug) {
            window.open(`https://github.com/apps/${appSlug}/installations/new`, "_blank");
        } else {
            window.open("https://github.com/settings/apps/authorizations", "_blank");
        }
    };

    // Handle searching
    useEffect(() => {
        if (!searchQuery) return;

        const timer = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await fetch(`/api/repos?q=${encodeURIComponent(searchQuery)}`);
                if (!res.ok) throw new Error("Search failed");
                const data = await res.json();

                const searchResults: RepoConfig[] = data.map((repo: any) => ({
                    id: repo.id,
                    name: repo.name,
                    fullName: repo.fullName,
                    defaultBranch: repo.defaultBranch,
                    description: repo.description || "",
                    language: repo.language || "Unknown",
                    selected: false,
                    docsLocation: "same" as DocsLocation,
                    sourceBranch: repo.defaultBranch || "develop",
                    excludedPaths: [],
                    docsDirectory: "",
                }));

                setRepos((prev) => {
                    const selected = prev.filter(r => r.selected);
                    const selectedIds = new Set(selected.map(r => r.id));
                    const newMatches = searchResults.filter(r => !selectedIds.has(r.id));

                    return [...selected, ...newMatches];
                });
            } catch (error) {
                console.error("Search error:", error);
            } finally {
                setIsSearching(false);
            }
        }, 500); // 500ms debounce

        return () => clearTimeout(timer);
    }, [searchQuery, setRepos]);

    const filteredRepos = repos.filter((repo) =>
        repo.name.toLowerCase().includes(searchQuery.toLowerCase()) || repo.selected
    );

    const selectedRepos = repos.filter((r) => r.selected);

    // Auto-expand the first selected repo or recently selected repo if none is expanded
    useEffect(() => {
        if (selectedRepos.length > 0 && !expandedRepoId) {
            setExpandedRepoId(selectedRepos[0].id);
        } else if (selectedRepos.length === 0) {
            setExpandedRepoId(null);
        }
    }, [selectedRepos.length]);

    const toggleRepo = (id: string) => {
        setRepos((prev) =>
            prev.map((r) => {
                if (r.id === id) {
                    const nextSelected = !r.selected;
                    if (nextSelected) {
                        setExpandedRepoId(r.id);
                    }
                    return { ...r, selected: nextSelected };
                }
                return r;
            })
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

    return (
        <div className="space-y-8">
            {/* Step Header */}
            <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    Connect your code and documentation
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Select the repositories you want to track and verify their documentation paths.
                </p>
            </div>

            {/* Loading State */}
            {isLoading && (
                <div className="flex flex-col items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Fetching your repositories from GitHub...
                    </p>
                </div>
            )}

            {/* Error State */}
            {!isLoading && fetchError && (
                <div className="flex flex-col items-center justify-center py-16 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl">
                    <AlertCircle className="w-8 h-8 text-red-500 mb-4" />
                    <p className="text-sm text-red-700 dark:text-red-300 mb-4">
                        {fetchError}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                        Refresh page
                    </button>
                </div>
            )}

            {!isLoading && !fetchError && (
                <>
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
                                    className="w-full pl-10 pr-20 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-mono"
                                />
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                    <button
                                        onClick={() => fetchRepos(true)}
                                        disabled={isSearching}
                                        className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-md transition-all group cursor-pointer"
                                        title="Refresh repositories"
                                    >
                                        <RefreshCw className={`w-4 h-4 ${isSearching ? "animate-spin text-blue-500" : ""}`} />
                                    </button>
                                </div>
                                {isSearching && (
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Repo List */}
                        <div className="divide-y divide-slate-100 dark:divide-slate-800/50 max-h-72 overflow-y-auto">
                            {filteredRepos.length > 0 ? (
                                filteredRepos.map((repo) => (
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
                                ))
                            ) : (
                                <div className="py-12 text-center">
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        No repositories found matching "{searchQuery}"
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Selection Count */}
                        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/30 border-t border-slate-200 dark:border-slate-800">
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {selectedRepos.length}
                                </span>{" "}
                                repositor{selectedRepos.length === 1 ? "y" : "ies"} selected
                            </p>
                            <button
                                onClick={handleManageAccess}
                                className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1 transition-colors cursor-pointer group"
                            >
                                Don&apos;t see your repository? <span className="underline decoration-slate-300 dark:decoration-slate-600 group-hover:decoration-blue-400 transition-all">Manage Access</span>
                                <ExternalLink className="w-3 h-3 opacity-50" />
                            </button>
                        </div>
                    </div>

                    {/* Mapping Configuration */}
                    {selectedRepos.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                Configuration
                                <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                            </h3>

                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-6">
                                {/* Header */}
                                <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
                                        <Code className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                                            Connection & Documentation Settings
                                        </h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Configure branches, paths, and documentation locations for your repositories.
                                        </p>
                                    </div>
                                </div>

                                {/* Source Code Repositories */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Source Code Repositories</span>
                                        <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                    </div>

                                    <div className="space-y-3">
                                        {selectedRepos.map((repo) => {
                                            const isExpanded = expandedRepoId === repo.id;
                                            return (
                                                <div key={repo.id} className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
                                                    {/* Header row */}
                                                    <div
                                                        onClick={() => setExpandedRepoId(isExpanded ? null : repo.id)}
                                                        className="flex items-center justify-between px-4 py-3 bg-slate-50/50 dark:bg-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                                                    >
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <Code className="w-4 h-4 text-slate-400 shrink-0" />
                                                            <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                                                {repo.name}
                                                            </span>
                                                            {repo.sourceBranch && (
                                                                <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                                                    {repo.sourceBranch}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleRepo(repo.id);
                                                                }}
                                                                className="p-1 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                                                                title="Remove repository"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                            <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} />
                                                        </div>
                                                    </div>

                                                    {/* Collapsible content */}
                                                    {isExpanded && (
                                                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950/20 space-y-4">
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                                                <div className="space-y-2">
                                                                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider">
                                                                        Source Code Branch
                                                                    </label>
                                                                    <SearchableSelect
                                                                        value={repo.sourceBranch}
                                                                        onChange={(val) => updateRepoConfig(repo.id, { sourceBranch: val })}
                                                                        placeholder="e.g. main"
                                                                        repoFullName={repo.fullName || repo.name}
                                                                        type="branch"
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-500 uppercase tracking-wider">
                                                                        Excluded Paths <span className="text-[11px] opacity-80 font-normal lowercase">(Optional)</span>
                                                                    </label>
                                                                    <MultiPathSelector
                                                                        paths={repo.excludedPaths}
                                                                        onChange={(val) => updateRepoConfig(repo.id, { excludedPaths: val })}
                                                                        repoFullName={repo.fullName || repo.name}
                                                                        placeholder="e.g. vendor/, internal/"
                                                                        helperText="Folders to exclude from entity extraction."
                                                                    />
                                                                </div>
                                                            </div>

                                                            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-850">
                                                                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider block">
                                                                    Documentation Location
                                                                </label>
                                                                <div className="flex p-1 bg-slate-100 dark:bg-slate-800/50 rounded-xl w-fit">
                                                                    <button
                                                                        onClick={() => {
                                                                            updateRepoConfig(repo.id, {
                                                                                docsLocation: "same",
                                                                                docsDirectory: ""
                                                                            });
                                                                        }}
                                                                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${repo.docsLocation === "same"
                                                                            ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm"
                                                                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                                                            }`}
                                                                    >
                                                                        <FolderOpen className="w-3.5 h-3.5" />
                                                                        Same Repo
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            updateRepoConfig(repo.id, {
                                                                                docsLocation: "different",
                                                                                docsDirectory: undefined
                                                                            });
                                                                        }}
                                                                        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${repo.docsLocation === "different"
                                                                            ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm"
                                                                            : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                                                                            }`}
                                                                    >
                                                                        <BookOpen className="w-3.5 h-3.5" />
                                                                        Different Repo
                                                                    </button>
                                                                </div>

                                                                {repo.docsLocation === "same" && (
                                                                    <div className="pt-2">
                                                                        <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-500 uppercase tracking-wider mb-2">
                                                                            Docs Directory
                                                                        </label>
                                                                        <SearchableSelect
                                                                            value={repo.docsDirectory || ""}
                                                                            onChange={(val) => updateRepoConfig(repo.id, { docsDirectory: val })}
                                                                            placeholder="e.g. docs/latest"
                                                                            repoFullName={repo.fullName || repo.name}
                                                                            type="folder"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Shared Documentation Target */}
                                {selectedRepos.some(r => r.docsLocation === "different") && (
                                    <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Shared Documentation Target</span>
                                            <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800" />
                                        </div>

                                        <div className="space-y-4">
                                            <div className="relative">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="text"
                                                    placeholder="Search docs repository..."
                                                    value={docsSearchQuery}
                                                    onFocus={() => setIsDocsDropdownOpen(true)}
                                                    onChange={(e) => {
                                                        setDocsSearchQuery(e.target.value);
                                                        setIsDocsDropdownOpen(true);
                                                    }}
                                                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all font-medium font-mono"
                                                />

                                                {isDocsDropdownOpen && (
                                                    <>
                                                        <div className="fixed inset-0 z-10" onClick={() => setIsDocsDropdownOpen(false)} />
                                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto py-1">
                                                            {(() => {
                                                                const query = docsSearchQuery.toLowerCase();
                                                                const available = repos.filter(r => !targetConfigs.some(tc => tc.repoName === (r.fullName || r.name)));

                                                                const filtered = available
                                                                    .filter(r => r.name.toLowerCase().includes(query))
                                                                    .slice(0, 5);

                                                                if (filtered.length === 0) return <div className="px-3 py-2 text-xs text-slate-500 italic">No matches</div>;

                                                                return filtered.map((r) => (
                                                                    <button
                                                                        key={r.id}
                                                                        onClick={() => {
                                                                            setTargetConfigs([...targetConfigs, {
                                                                                repoName: r.fullName || r.name,
                                                                                repoId: r.id,
                                                                                docsBranch: r.defaultBranch || "develop"
                                                                            }]);
                                                                            setDocsSearchQuery("");
                                                                            setIsDocsDropdownOpen(false);
                                                                        }}
                                                                        className="w-full px-4 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 text-sm flex items-center gap-2 cursor-pointer"
                                                                    >
                                                                        <GitBranch className="w-3.5 h-3.5 text-slate-400" />
                                                                        {r.name}
                                                                    </button>
                                                                ));
                                                            })()}
                                                        </div>
                                                    </>
                                                )}
                                            </div>

                                            {/* Target rows */}
                                            <div className="space-y-2">
                                                {targetConfigs.map((tc) => (
                                                    <div key={tc.repoName} className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                                                        <BookOpen className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-[11px] font-semibold text-slate-900 dark:text-white truncate uppercase tracking-wider">
                                                                {tc.repoName.split('/')[1] || tc.repoName}
                                                            </p>
                                                        </div>
                                                        <div className="w-36">
                                                            <SearchableSelect
                                                                value={tc.docsBranch || ""}
                                                                onChange={(val) => {
                                                                    setTargetConfigs((prev) =>
                                                                        prev.map((t) =>
                                                                            t.repoName === tc.repoName
                                                                                ? { ...t, docsBranch: val }
                                                                                : t
                                                                        )
                                                                    );
                                                                }}
                                                                placeholder="develop"
                                                                repoFullName={tc.repoName}
                                                                type="branch"
                                                            />
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                setTargetConfigs((prev) =>
                                                                    prev.filter((t) => t.repoName !== tc.repoName)
                                                                );
                                                            }}
                                                            className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default StepRepoMapping;
