"use client";

import React from "react";
import { AlertTriangle, FileWarning, RefreshCw, MessageSquare, ArrowRight, Github } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";
import Link from "next/link";
import Button from "@/components/Button";

const LandingProblem = () => {
    return (
        <section id="problem" className="py-24 bg-slate-50 dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div className="flex flex-col items-start">
                        <SectionBadge text="The Problem" />
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-6">
                            Why did this break? Why are we still answering the same questions?
                        </h2>
                        <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-8">
                            As release velocity increases, undocumented changes slip into production, causing developer confusion, AI agent failures, and escalating support costs.
                        </p>

                        <div className="mt-4 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg max-w-lg">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">See what’s broken in your docs</h3>
                            <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 leading-relaxed">
                                Takes under 2 minutes. Connect GitHub and get your first report. No code changes required.
                            </p>
                            <Link href="/auth" className="w-fit">
                                <Button className="w-full sm:w-auto cursor-pointer bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/20 h-12 px-6 rounded-xl group flex items-center justify-center gap-2">
                                    <Github className="w-5 h-5" />
                                    Connect GitHub
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </Link>
                        </div>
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
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Code changes ship without documentation updates, causing developers and AI agents to rely on outdated assumptions and fail unexpectedly.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
                                        <FileWarning className="w-6 h-6 text-amber-600 dark:text-amber-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Missing Documentation for New Features</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">New endpoints, parameters, and features are shipped without any documentation, leaving both developers and AI agents unable to correctly use or discover them.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                                        <RefreshCw className="w-6 h-6 text-slate-600 dark:text-slate-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Obsolete Documentation</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Documentation continues to reference removed endpoints and deprecated features, causing developers and AI agents to rely on functionality that no longer exists.</p>
                                    </div>
                                </div>
                                <div className="flex gap-4">
                                    <div className="w-12 h-12 rounded-full bg-cyan-100 dark:bg-cyan-500/10 flex items-center justify-center shrink-0">
                                        <MessageSquare className="w-6 h-6 text-cyan-600 dark:text-cyan-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No Feedback Loop from Real Usage</h3>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm">Recurring confusion from developers and AI-assisted workflows is never fed back into documentation, causing the same failures to repeat.</p>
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
