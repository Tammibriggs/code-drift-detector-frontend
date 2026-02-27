"use client";

import React from "react";
import { ShieldCheck, Settings, TrendingUp } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

const LandingPillars = () => {
    return (
        <section id="pillars" className="py-24 bg-white dark:bg-slate-950 relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none">
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center mb-16">
                    <SectionBadge text="Key Capabilities" />
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white mt-4 mb-6 tracking-tight">
                        Documentation integrity for fast-shipping founders and teams.
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto text-lg">
                        Detect and fix documentation gaps during pull requests and after merges so no change ships undocumented.
                    </p>
                </div>

                <div className="grid md:grid-cols-6 gap-6 max-w-6xl mx-auto">
                    <div className="md:col-span-4 group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:border-blue-500/50 transition-all duration-300">
                        <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                            <ShieldCheck className="w-32 h-32 text-blue-500" />
                        </div>
                        <div className="relative z-10 h-full flex flex-col justify-between">
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center mb-6">
                                    <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Release Safety</h3>
                                <p className="text-slate-600 dark:text-slate-400 text-lg max-w-md leading-relaxed">
                                    Automatically detect when code changes impact public APIs and flag missing or outdated documentation before merge. Stop undocumented breaking changes at the source.
                                </p>
                            </div>
                            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4">
                                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Enforcement Active</span>
                                <div className="flex gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500/50" />
                                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-2 group relative overflow-hidden bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:border-purple-500/50 transition-all duration-300">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center mb-6">
                            <Settings className="w-6 h-6 text-purple-600 dark:text-purple-500" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Operational Control
                        </h3>
                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                            Enforce documentation checks inside pull requests. Surface impacted docs, generate draft updates, and maintain a clear audit trail of every documentation change.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            <span className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-bold text-slate-500">PR ENFORCEMENT</span>
                            <span className="px-2 py-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-[10px] font-bold text-slate-500">AUDIT TRAIL</span>
                        </div>
                    </div>

                    <div className="md:col-span-6 group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 hover:border-cyan-500/50 transition-all duration-300">
                        <div className="grid md:grid-cols-2 gap-8 items-center">
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 flex items-center justify-center mb-6">
                                    <TrendingUp className="w-6 h-6 text-cyan-600 dark:text-cyan-500" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Scale Without Documentation Chaos</h3>
                                <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                                    As PR volume and API surface area grow, automatically identify impacted documentation and monitor post-release support signals to prevent documentation drift from compounding.
                                </p>
                            </div>
                            <div className="relative h-48 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700 p-6 overflow-hidden">
                                <div className="absolute inset-x-6 bottom-6 flex items-end gap-2 h-24">
                                    {[40, 60, 45, 90, 65, 80, 50, 85, 95, 70].map((h, i) => (
                                        <div key={i} className="flex-1 bg-cyan-500/20 rounded-t-sm group-hover:bg-cyan-500/40 transition-colors" style={{ height: `${h}%` }} />
                                    ))}
                                </div>
                                <div className="flex justify-between items-start text-cyan-600 dark:text-cyan-500/60 font-mono text-[10px]">
                                    <span>DEBT_CONTAINMENT</span>
                                    <span>VELOCITY_STABLE</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingPillars;
