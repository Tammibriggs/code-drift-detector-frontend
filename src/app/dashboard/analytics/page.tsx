"use client";

import React from "react";
import {
    ShieldCheck,
    TrendingUp,
    Clock,
    MessageSquareOff,
    ArrowUpRight,
    ArrowDownRight
} from "lucide-react";

export default function AnalyticsPage() {
    return (
        <div className="space-y-8">
            {/* Header section */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Analytics & ROI</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Measure the impact of FluentDocs on your engineering velocity and documentation integrity.
                </p>
            </div>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Documentation Integrity Score */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <ShieldCheck className="w-24 h-24 text-blue-600 dark:text-blue-400 -mr-8 -mt-8" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-2">
                            <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <h3 className="text-sm font-medium">Doc Integrity Score</h3>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900 dark:text-white">98%</span>
                            <span className="flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                <ArrowUpRight className="w-3 h-3 mr-0.5" /> +2%
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Of 142 Public & Internal API changes this month, 139 had documentation correctly updated.
                        </p>
                    </div>
                </div>

                {/* Time & Cost Saved */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <TrendingUp className="w-24 h-24 text-emerald-600 dark:text-emerald-400 -mr-8 -mt-8" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-2">
                            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <h3 className="text-sm font-medium">Time / Cost Saved</h3>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900 dark:text-white">~48h</span>
                            <span className="flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                <ArrowUpRight className="w-3 h-3 mr-0.5" /> +12h
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Saved roughly $4,200 by auto-generating 24 complex technical drafts.
                        </p>
                    </div>
                </div>

                {/* Support Deflection */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <MessageSquareOff className="w-24 h-24 text-purple-600 dark:text-purple-400 -mr-8 -mt-8" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-2">
                            <MessageSquareOff className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                            <h3 className="text-sm font-medium">Support Deflection</h3>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900 dark:text-white">14</span>
                            <span className="flex items-center text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                <ArrowUpRight className="w-3 h-3 mr-0.5" /> +5
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Tickets deflected by resolving 3 highly requested troubleshooting pages.
                        </p>
                    </div>
                </div>

                {/* Review Bottlenecks */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Clock className="w-24 h-24 text-orange-600 dark:text-orange-400 -mr-8 -mt-8" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-2">
                            <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            <h3 className="text-sm font-medium">Avg Review Time</h3>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900 dark:text-white">2.4d</span>
                            <span className="flex items-center text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-1.5 py-0.5 rounded">
                                <ArrowDownRight className="w-3 h-3 mr-0.5" /> -0.5d
                            </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                            Time a suggestion sits in 'Reviewing' state before being merged.
                        </p>
                    </div>
                </div>
            </div>

            {/* Extended Charts / Metrics Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

                {/* Large Chart Area Placeholder */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm min-h-[300px] flex flex-col justify-between">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Documentation PR Velocity</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Changes merged over the last 30 days.</p>
                    </div>
                    <div className="flex items-center justify-center flex-1 my-8">
                        {/* Placeholder for real chart implementation */}
                        <div className="w-full h-full border border-dashed border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center">
                            <span className="text-sm text-slate-400 dark:text-slate-500">Chart rendering area</span>
                        </div>
                    </div>
                </div>

                {/* Top Sources List */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm min-h-[300px]">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Top Sources of Drift</h3>
                    <div className="space-y-4">
                        {[
                            { name: "Pull Requests", percent: 65, color: "bg-blue-500", label: "Developer driven" },
                            { name: "Zendesk Tickets", percent: 20, color: "bg-emerald-500", label: "User complaints" },
                            { name: "Discord", percent: 10, color: "bg-indigo-500", label: "Community questions" },
                            { name: "Slack", percent: 5, color: "bg-amber-500", label: "Internal team confusion" },
                        ].map((source, i) => (
                            <div key={i}>
                                <div className="flex justify-between items-center mb-1.5">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{source.name}</span>
                                    <span className="text-xs text-slate-500">{source.percent}%</span>
                                </div>
                                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                                    <div className={`${source.color} h-2 rounded-full`} style={{ width: `${source.percent}%` }}></div>
                                </div>
                                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{source.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
