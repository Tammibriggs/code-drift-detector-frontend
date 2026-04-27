"use client";

import React from "react";
import { GitBranch, FileText, RefreshCw, Search } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

const LandingWorkflow = () => {
    return (
        <section id="how-it-works" className="py-24 bg-slate-50 dark:bg-[#020617] border-y border-slate-200 dark:border-slate-800/50 overflow-hidden relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-20">
                    <SectionBadge text="Workflow" />
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mt-4 mb-6 tracking-tight">
                        How it works
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
                        Enforce documentation accuracy from PR to production.
                    </p>
                </div>

                <div className="relative max-w-5xl mx-auto">
                    <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-blue-500 via-purple-500 to-cyan-500 hidden md:block" />

                    <div className="space-y-24 md:space-y-32">
                        {/* Step 1: First Scan */}
                        <div className="relative grid md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-0 group">
                            <div className="md:text-right md:pr-16 order-2 md:order-1">
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">1. First Scan</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                                    Fix existing documentation debt. Initial scans recover traceability links between documentation and code, leveraging static analysis to catch stale references, identify undocumented public surfaces, detect drifts, and compute an initial Documentation Health Score.
                                </p>
                            </div>
                            <div className="relative md:static order-1 md:order-2 flex justify-start md:justify-center">
                                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-500/20 shadow-2xl flex items-center justify-center z-20 group-hover:scale-110 transition-transform duration-300">
                                    <Search className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                                    <div className="absolute -inset-2 bg-blue-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <div className="hidden md:block order-3" />
                        </div>

                        {/* Step 2: PR Enforcement */}
                        <div className="relative grid md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-0 group">
                            <div className="hidden md:block order-1" />
                            <div className="relative md:static order-1 md:order-2 flex justify-start md:justify-center">
                                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border-2 border-purple-500/20 shadow-2xl flex items-center justify-center z-20 group-hover:scale-110 transition-transform duration-300">
                                    <GitBranch className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                                    <div className="absolute -inset-2 bg-purple-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <div className="md:text-left md:pl-16 order-2 md:order-3">
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">2. PR Enforcement</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                                    Continuous accuracy embedded into your workflow. Automated analysis of pull request diffs identifies exactly which documentation pages are affected by code changes, flagging gaps before merge to ensure no undocumented change reaches production.
                                </p>
                            </div>
                        </div>

                        {/* Step 3: Context-Aware Drafting */}
                        <div className="relative grid md:grid-cols-[1fr_auto_1fr] items-center gap-8 md:gap-0 group">
                            <div className="md:text-right md:pr-16 order-2 md:order-1">
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">3. Context-Aware Drafting</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                                    Intelligent drift resolution. By combining static analysis signals with repository intelligence, and custom Agent instructions, structured drafts are automatically generated through surgical updates that maintain formatting while ensuring claims align with the actual change.
                                </p>
                            </div>
                            <div className="relative md:static order-1 md:order-2 flex justify-start md:justify-center">
                                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-900 border-2 border-emerald-500/20 shadow-2xl flex items-center justify-center z-20 group-hover:scale-110 transition-transform duration-300">
                                    <FileText className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                                    <div className="absolute -inset-2 bg-emerald-500/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <div className="hidden md:block order-3" />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingWorkflow;
