"use client";

import React, { useState } from "react";
import {
    Github,
    Slack,
    Mail,
    MessageSquare,
    AlertCircle,
    CheckCircle2,
    Plus,
    MoreHorizontal
} from "lucide-react";
import Button from "@/components/Button";

// Assuming we have icons or svgs for Discord and Zendesk. We'll use MessageSquare as fallback for Zendesk and Discord.

export default function IntegrationsPage() {
    return (
        <div className="space-y-8">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Integrations</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Connect external sources to monitor support signals and automate documentation drift detection.
                    </p>
                </div>
            </div>

            {/* Configured Source: GitHub App (Core) */}
            <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Core Integration</h2>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-4">
                        <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center shrink-0 border border-slate-200 dark:border-slate-700">
                            <Github className="w-6 h-6 text-slate-900 dark:text-white" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-slate-900 dark:text-white">GitHub App</h3>
                                <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    Connected
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                Acme Corp Organization • 12 Repositories tracked
                            </p>
                        </div>
                    </div>
                    <Button variant="outline" className="w-full sm:w-auto">Manage in GitHub</Button>
                </div>
            </div>

            {/* Support Signals */}
            <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Support Signals</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

                    {/* Zendesk */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm group hover:border-blue-300 dark:hover:border-blue-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 bg-[#03363D] rounded-xl flex items-center justify-center -ml-1">
                                <span className="text-white font-bold text-lg">Z</span>
                            </div>
                            <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
                                <CheckCircle2 className="w-3 h-3 mr-1" />
                                Active
                            </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Zendesk</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                            Automatically cluster support tickets by semantic similarity to suggest troubleshooting guides.
                        </p>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-xs text-slate-500 dark:text-slate-400">Syncing every 1h</span>
                            <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1">
                                <MoreHorizontal className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Discord */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm group hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 bg-[#5865F2] rounded-xl flex items-center justify-center -ml-1">
                                <MessageSquare className="w-5 h-5 text-white" />
                            </div>
                            <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                Not Connected
                            </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Discord</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                            Monitor community help channels for frequent questions to turn into FAQ pages.
                        </p>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <Button variant="outline" className="w-full justify-center py-1.5 text-sm h-8">
                                <Plus className="w-4 h-4 mr-1" /> Connect
                            </Button>
                        </div>
                    </div>

                    {/* Slack */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm group hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 bg-white border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center -ml-1">
                                <Slack className="w-5 h-5 text-[#E01E5A]" />
                            </div>
                            <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                Not Connected
                            </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Slack</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                            Listen to internal engineering discussions or public help channels for docs mapping.
                        </p>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <Button variant="outline" className="w-full justify-center py-1.5 text-sm h-8">
                                <Plus className="w-4 h-4 mr-1" /> Connect
                            </Button>
                        </div>
                    </div>

                    {/* Gmail */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm group hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-10 h-10 bg-white border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-center -ml-1">
                                <Mail className="w-5 h-5 text-rose-500" />
                            </div>
                            <span className="flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                Not Connected
                            </span>
                        </div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Gmail / Inbox</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                            Scan support inbox labels to find email loops that could be resolved with documentation.
                        </p>
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <Button variant="outline" className="w-full justify-center py-1.5 text-sm h-8">
                                <Plus className="w-4 h-4 mr-1" /> Connect
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Call to action for custom API */}
            <div className="mt-8 bg-linear-to-br from-indigo-500/5 to-purple-500/5 border border-indigo-100 dark:border-indigo-500/20 rounded-2xl p-6 text-center">
                <AlertCircle className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">Need a custom integration?</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-4">
                    Send events directly to the FluentDocs ingest API to monitor internal ticketing systems or proprietary chat tools.
                </p>
                <Button variant="primary">View API Documentation</Button>
            </div>
        </div>
    );
}
