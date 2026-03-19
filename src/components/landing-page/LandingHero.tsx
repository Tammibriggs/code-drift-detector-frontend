"use client";

import React from "react";
import Link from "next/link";
import { Layout, Github, Code, ArrowRight, LayoutDashboard, Rocket } from "lucide-react";
import Button from "@/components/Button";
import { useSession } from "next-auth/react";

const LandingHero = () => {
    const { data: session } = useSession();
    const onboarded = (session?.user as any)?.isOnboarded;

    return (
        <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-20 overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl z-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-[100px]" />
                <div className="absolute top-20 right-1/4 w-64 h-64 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-[80px]" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="text-left">
                        <h1 className="text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
                            Catch undocumented changes <br className="hidden lg:block" />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:via-cyan-400 dark:to-blue-400 animate-gradient-x">
                                before they reach production.
                            </span>
                        </h1>
                        <p className="text-lg lg:text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed max-w-xl">
                            FluentDocs ensures that fast-moving engineering teams never ship features without accurate documentation by detecting impacted docs in pull requests, suggesting updates, and optionally blocking the merge.
                            {/* FluentDocs is a documentation integrity system that detects documentation drifts during pull requests, flags impacted docs, and generates structured updates so every release ships with accurate documentation. */}
                        </p>

                        <div className="flex flex-wrap gap-4 mb-12 lg:mb-0">
                            {session ? (
                                <Link href={onboarded ? "/dashboard" : "/onboarding"}>
                                    <Button
                                        className="cursor-pointer whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/20 h-14 px-8 rounded-2xl group flex items-center gap-2"
                                    >
                                        {onboarded ? (
                                            <>
                                                Go to Dashboard
                                                <LayoutDashboard className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        ) : (
                                            <>
                                                Continue Onboarding
                                                <Rocket className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </>
                                        )}
                                    </Button>
                                </Link>
                            ) : (
                                <Link href="/auth">
                                    <Button
                                        className="cursor-pointer whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white shadow-xl shadow-blue-600/20 h-14 px-8 rounded-2xl group"
                                    >
                                        Start Free Trial
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </div>

                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                        <div className="relative aspect-[4/3] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex items-center justify-center">
                            <div className="absolute inset-0 bg-slate-100 dark:bg-slate-800/50 flex flex-col items-center justify-center p-8 text-center">
                                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center mb-4">
                                    <Code className="w-8 h-8 text-blue-600 dark:text-blue-500" />
                                </div>
                                <h3 className="font-bold text-slate-900 dark:text-white mb-2">Automated Documentation Flow</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">Video/GIF Asset will be placed here showcasing PR detection and AI generation.</p>
                            </div>
                            <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur rounded-xl border border-slate-700 p-4 transform translate-y-8 group-hover:translate-y-0 transition-transform duration-500">
                                <div className="flex gap-1.5 mb-2">
                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                </div>
                                <div className="font-mono text-[10px] text-slate-300 space-y-1">
                                    <p className="text-blue-400">const impact = checkImpact(diff)</p>
                                    <p className="text-purple-400">if (impact.breaking) {'{'}</p>
                                    <p className="pl-4 text-slate-400">await fluentDocs.generateDraft(context)</p>
                                    <p className="text-purple-400">{'}'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingHero;
