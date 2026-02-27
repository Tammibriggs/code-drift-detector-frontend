"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    AlertTriangle,
    GitPullRequest,
    MessageSquare,
    Check,
    X,
    Clock,
    ArrowRight,
    Search,
    Filter,
    Activity,
    ShieldCheck,
    MessageSquareOff,
    FileBox
} from "lucide-react";
import Button from "@/components/Button";

// Mock data based on the SRS Suggestion / Evidence schema
const MOCK_SUGGESTIONS = [
    {
        id: "1",
        title: "Update User Authentication API Documentation",
        source: {
            type: "PR",
            icon: GitPullRequest,
            label: "PR #142",
            url: "#"
        },
        targetVersion: "v3-beta",
        severity: "Critical",
        impact: "Public API Signature Changed - 2 pages impacted",
        confidence: "High",
        timeAgo: "2 hours ago",
        status: "Reviewing",
        excerpt: "Changed `loginUser(email, password)` to `loginUser(credentials: UserCredentials)` which breaks existing auth flows."
    },
    {
        id: "2",
        title: "Add Troubleshooting Section for Redis Connection Timeout",
        source: {
            type: "Zendesk",
            icon: MessageSquare,
            label: "7 Tickets",
            url: "#"
        },
        targetVersion: "v2.4",
        severity: "High",
        impact: "Reduces support volume by ~4%",
        confidence: "Medium",
        timeAgo: "5 hours ago",
        status: "Reviewing",
        excerpt: "Users are reporting Redis `connection_timeout` errors on startup when using the new v2.4 image cluster."
    },
    {
        id: "3",
        title: "Update CLI Setup Guide arguments",
        source: {
            type: "PR",
            icon: GitPullRequest,
            label: "PR #150",
            url: "#"
        },
        targetVersion: "v2.5",
        severity: "Medium",
        impact: "Parameter additions - 1 page impacted",
        confidence: "High",
        timeAgo: "1 day ago",
        status: "Reviewing",
        excerpt: "Added `--force-sync` and `--dry-run` to the `fluent-cli init` command."
    }
];

const SeverityBadge = ({ severity }: { severity: string }) => {
    const styles = {
        Critical: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 border-rose-200 dark:border-rose-500/30",
        High: "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400 border-orange-200 dark:border-orange-500/30",
        Medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 border-yellow-200 dark:border-yellow-500/30",
        Low: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border-blue-200 dark:border-blue-500/30",
    }[severity] || "bg-slate-100 text-slate-700 border-slate-200";

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}>
            {severity}
        </span>
    );
};

export default function DashboardOverview() {
    const [searchQuery, setSearchQuery] = useState("");

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Overview</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Monitor documentation integrity and review AI-detected drift.
                </p>
            </div>

            {/* KPI Overview Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-2">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                            <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="font-medium text-slate-600 dark:text-slate-400 text-sm">Action Items</h3>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">12</span>
                        <span className="text-xs text-slate-500">pending review</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <h3 className="font-medium text-slate-600 dark:text-slate-400 text-sm">Doc Integrity</h3>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">98%</span>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">+2% this week</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
                            <MessageSquareOff className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <h3 className="font-medium text-slate-600 dark:text-slate-400 text-sm">Tickets Deflected</h3>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">14</span>
                        <span className="text-xs text-slate-500">via docs this month</span>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
                            <FileBox className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h3 className="font-medium text-slate-600 dark:text-slate-400 text-sm">Tracked Surfaces</h3>
                    </div>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">3</span>
                        <span className="text-xs text-slate-500">active repositories</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6">
                <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Review Suggestions</h2>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative">
                        <select
                            className="appearance-none pl-3 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
                        >
                            <option>All Versions</option>
                            <option>v3-beta</option>
                            <option>v2.5</option>
                            <option>v2.4</option>
                        </select>
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search suggestions..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 w-full sm:w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                        />
                    </div>
                </div>
            </div>

            {/* Suggestions Feed */}
            <div className="space-y-4">
                {MOCK_SUGGESTIONS.map((suggestion) => {
                    const SourceIcon = suggestion.source.icon;
                    return (
                        <div
                            key={suggestion.id}
                            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 group flex flex-col sm:flex-row gap-5"
                        >
                            {/* Left block (metadata/title) */}
                            <div className="flex-1 space-y-3">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <SeverityBadge severity={suggestion.severity} />

                                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                                        <SourceIcon className="w-3.5 h-3.5" />
                                        <span>{suggestion.source.label}</span>
                                    </div>

                                    {suggestion.targetVersion && (
                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-2 py-1 rounded-md">
                                            <span>Target: {suggestion.targetVersion}</span>
                                        </div>
                                    )}

                                    <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {suggestion.timeAgo}
                                    </span>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {suggestion.title}
                                    </h3>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                                        <span className="font-semibold text-slate-700 dark:text-slate-300">Evidence:</span> {suggestion.excerpt}
                                    </p>
                                </div>

                                <div className="flex items-center gap-4 pt-1">
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                                        <span>Impact: {suggestion.impact}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-xs text-slate-500">
                                        <svg className="w-4 h-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span>{suggestion.confidence} Confidence</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right block (actions) */}
                            <div className="flex sm:flex-col items-center justify-end sm:justify-center gap-2 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-4 sm:pt-0 sm:pl-5">
                                <Link href={`/dashboard/drafts/${suggestion.id}`} className="w-full">
                                    <Button variant="primary" className="w-full justify-center">
                                        Review Draft
                                        <ArrowRight className="w-4 h-4 ml-1.5" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State placeholder if needed */}
            {MOCK_SUGGESTIONS.length === 0 && (
                <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                    <Check className="w-12 h-12 text-emerald-500 mx-auto mb-4 opacity-50" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">All caught up!</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-2">
                        No documentation drift detected. Your codebase and documentation are perfectly in sync.
                    </p>
                </div>
            )}
        </div>
    );
}
