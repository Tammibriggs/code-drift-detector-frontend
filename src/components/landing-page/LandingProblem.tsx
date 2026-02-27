"use client";

import React from "react";
import { AlertTriangle, Users, Zap } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

const LandingProblem = () => {
    return (
        <section id="problem" className="py-24 bg-slate-50 dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <SectionBadge text="The Problem" />
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-6">
                            Why did this break? and Why are we still answering the same questions?
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-8">
                            As release velocity increases, undocumented changes slip into production, causing user confusion and escalating support costs.
                        </p>
                    </div>
                    <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-rose-500/10 to-orange-500/10 dark:from-rose-500/15 dark:to-orange-500/15 rounded-3xl transform rotate-3 scale-105" />
                        <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-xl">
                            <div className="space-y-6">
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-500/10 flex items-center justify-center shrink-0">
                                        <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Undocumented Breaking Changes</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Undocumented breaking changes trigger emergency hotfixes, production incidents, and erosion of user trust.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
                                        <Users className="w-6 h-6 text-amber-600 dark:text-amber-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Preventable Support Escalations</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Every undocumented change multiplies support tickets and escalations, increasing operational cost and pulling engineering into reactive work.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <Zap className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Documentation Drift at Scale</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Manual documentation review does not scale with release velocity. Gaps compound over time, eroding trust and slowing onboarding.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingProblem;
