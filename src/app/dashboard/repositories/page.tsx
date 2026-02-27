"use client";

import React, { useState } from "react";
import {
    FolderGit2,
    GitBranch,
    Settings2,
    Link as LinkIcon,
    ShieldAlert,
    ChevronRight,
    Search
} from "lucide-react";
import Button from "@/components/Button";
import RepoConfigModal from "./RepoConfigModal";

// The Repository Configuration page
export default function RepositoriesPage() {
    const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
    const [selectedRepoName, setSelectedRepoName] = useState("");

    const handleConfigureClick = (repoName: string) => {
        setSelectedRepoName(repoName);
        setIsConfigModalOpen(true);
    };

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Repositories</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Map your source code repositories to your documentation sites and configure PR enforcement.
                    </p>
                </div>
                <Button variant="primary">Connect Repository</Button>
            </div>

            {/* Tracked Repositories Card */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <FolderGit2 className="w-5 h-5 text-indigo-500" />
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Tracked Repositories</h2>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">All repositories configured in your organization.</p>
                    </div>
                    <Button variant="outline" size="sm">
                        <Settings2 className="w-4 h-4 mr-1.5" /> Org Settings
                    </Button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Repo Mapping Example 1 */}
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-300 dark:hover:border-blue-700/50 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between gap-4">

                            {/* Code Repo Side */}
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Source Code</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                                        <GitBranch className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">acme-corp/core-api</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            <p className="text-xs text-slate-500">Watched Paths: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-indigo-600 dark:text-indigo-400">/src/routes</code></p>
                                            <div className="flex">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Source: main</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Link Arrow */}
                            <div className="hidden md:flex items-center justify-center px-4 shrink-0 text-slate-300 dark:text-slate-700">
                                <div className="h-0.5 w-8 bg-current"></div>
                                <ChevronRight className="w-5 h-5 -ml-2" />
                            </div>

                            {/* Docs Repo Side */}
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Documentation Target</span>
                                    <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400">
                                        Suggest Mode
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-500/10 rounded-lg flex items-center justify-center shrink-0">
                                        <LinkIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">acme-corp/docs-site</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            <p className="text-xs text-slate-500">Target Dir: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-600 dark:text-blue-400">/content/api</code></p>
                                            <div className="flex">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Branch: main</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleConfigureClick("acme-corp/core-api")}>
                                <Settings2 className="w-4 h-4 mr-1.5" /> Configure
                            </Button>
                        </div>
                    </div>

                    {/* Repo Mapping Example 2 (Monorepo/Same Repo) */}
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-300 dark:hover:border-blue-700/50 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between gap-4">

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Source Code</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                                        <GitBranch className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">acme-corp/frontend-sdk</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            <p className="text-xs text-slate-500">Watched Paths: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-indigo-600 dark:text-indigo-400">/lib/public</code></p>
                                            <div className="flex">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Source: main</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="hidden md:flex items-center justify-center px-4 shrink-0 text-slate-300 dark:text-slate-700">
                                <div className="h-0.5 w-8 bg-current"></div>
                                <ChevronRight className="w-5 h-5 -ml-2" />
                            </div>

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Documentation Target</span>
                                    <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-400">
                                        Enforce Mode (Block Merge)
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                                        <GitBranch className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">acme-corp/frontend-sdk</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            <p className="text-xs text-slate-500">Target Dir: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-600 dark:text-blue-400">/docs</code></p>
                                            <div className="flex">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Branch: main</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleConfigureClick("acme-corp/frontend-sdk")}>
                                <Settings2 className="w-4 h-4 mr-1.5" /> Configure
                            </Button>
                        </div>
                    </div>

                    {/* Repo Mapping Example 3 (One-to-Multi) */}
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-300 dark:hover:border-blue-700/50 transition-colors">
                        <div className="flex flex-col md:flex-row justify-between gap-4">

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Source Code</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center shrink-0">
                                        <GitBranch className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900 dark:text-white">acme-corp/payment-engine</h3>
                                        <div className="flex flex-col gap-1 mt-1">
                                            <p className="text-xs text-slate-500">Watched Paths: Multiple</p>
                                            <div className="flex">
                                                <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Source: release/v2</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="hidden md:flex items-center justify-center px-4 shrink-0 text-slate-300 dark:text-slate-700">
                                <div className="h-0.5 w-8 bg-current"></div>
                                <ChevronRight className="w-5 h-5 -ml-2" />
                            </div>

                            <div className="flex-1 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Documentation Targets</span>
                                    <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400">
                                        1-to-Multi
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {/* Docs Target 1 */}
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-blue-50 dark:bg-blue-500/10 rounded-lg flex items-center justify-center shrink-0">
                                            <LinkIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">acme-corp/public-api-docs</h3>
                                            <p className="text-xs text-slate-500">Path: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-blue-600 dark:text-blue-400">/docs/payments</code></p>
                                        </div>
                                    </div>

                                    {/* Docs Target 2 */}
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-amber-50 dark:bg-amber-500/10 rounded-lg flex items-center justify-center shrink-0">
                                            <LinkIcon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">acme-corp/internal-wiki</h3>
                                            <p className="text-xs text-slate-500">Path: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-amber-600 dark:text-amber-400">/architecture</code></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleConfigureClick("acme-corp/payment-engine")}>
                                <Settings2 className="w-4 h-4 mr-1.5" /> Configure
                            </Button>
                        </div>
                    </div>

                </div>
            </div>

            {/* Empty State / Add Repo CTA */}
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center bg-slate-50/50 dark:bg-slate-900/50">
                <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Track another repository</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-4 max-w-sm mx-auto">
                    Select an installed GitHub repository to begin tracking its code changes for documentation drift.
                </p>
                <Button variant="outline">Add Repository</Button>
            </div>

            <RepoConfigModal
                isOpen={isConfigModalOpen}
                onClose={() => setIsConfigModalOpen(false)}
                repoName={selectedRepoName}
            />
        </div>
    );
}
