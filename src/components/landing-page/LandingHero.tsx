"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Package, BookOpen, Settings2, Zap, LayoutDashboard, Rocket, FileCode } from "lucide-react";
import Button from "@/components/Button";
import { useSession } from "next-auth/react";

const WATCHABLE_SURFACES = [
    {
        icon: Package,
        title: "SDK, Libraries & CLI",
        bgClass: "bg-blue-50 dark:bg-blue-500/10",
        iconClass: "text-blue-600 dark:text-blue-400"
    },
    {
        icon: BookOpen,
        title: "Tutorials & How-tos",
        bgClass: "bg-emerald-50 dark:bg-emerald-500/10",
        iconClass: "text-emerald-600 dark:text-emerald-400"
    },
    {
        icon: Zap,
        title: "Integration Guides",
        bgClass: "bg-indigo-50 dark:bg-indigo-500/10",
        iconClass: "text-indigo-600 dark:text-indigo-400"
    },
    {
        icon: Settings2,
        title: "Setup & Config",
        bgClass: "bg-amber-50 dark:bg-amber-500/10",
        iconClass: "text-amber-600 dark:text-amber-400"
    },
    {
        icon: FileCode,
        title: "READMEs",
        bgClass: "bg-rose-50 dark:bg-rose-500/10",
        iconClass: "text-rose-600 dark:text-rose-400"
    }
];

const LandingHero = () => {
    const { data: session } = useSession();
    const onboarded = (session?.user as any)?.isOnboarded;

    return (
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-white dark:bg-slate-950">
            {/* Background Decorations */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl">
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-[100px]" />
                    <div className="absolute top-20 right-1/4 w-64 h-64 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-[80px]" />
                </div>
                {/* Technical Grid Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div className="mb-6 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200/50 dark:border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest animate-fade-in">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                    </span>
                    Smart Drift Detection & PR Guardrail
                </div>

                <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-[1.1]">
                    Catch undocumented changes <br className="hidden lg:block" />
                    <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:via-cyan-400 dark:to-blue-400 animate-gradient-x">
                        before they reach production.
                    </span>
                </h1>

                <p className="max-w-2xl mx-auto text-lg lg:text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed font-medium">
                    FluentDocs ensures fast-moving engineering teams never ship features without accurate documentation by detecting drifts in pull requests and suggesting surgical updates.
                </p>

                {/* Auth CTAs */}
                <div className="flex flex-wrap justify-center gap-4 mb-16 relative z-20">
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

                {/* Integrated Doc Types / Watchable Surfaces */}
                <div className="max-w-5xl mx-auto">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-8">
                        Surfaces we monitor for drift
                    </p>
                    <div className="grid grid-cols-6 lg:grid-cols-5 gap-4">
                        {WATCHABLE_SURFACES.map((surface, index) => (
                            <div
                                key={index}
                                className={`group relative flex flex-col items-center p-5 lg:p-6 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 rounded-2xl hover:bg-white dark:hover:bg-slate-900 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 ${index < 3 ? "col-span-2 lg:col-span-1" : "col-span-3 lg:col-span-1"
                                    }`}
                            >
                                <div className={`p-2.5 rounded-xl ${surface.bgClass} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                                    <surface.icon className={`w-5 h-5 ${surface.iconClass}`} />
                                </div>
                                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                    {surface.title}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingHero;
