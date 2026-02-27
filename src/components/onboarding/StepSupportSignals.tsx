"use client";

import React, { useState } from "react";
import { MessageSquare, Mail, Headphones, Hash, CheckCircle2, ArrowRight } from "lucide-react";

type Integration = {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    color: string;
    connected: boolean;
};

const INITIAL_INTEGRATIONS: Integration[] = [
    {
        id: "discord",
        name: "Discord",
        description: "Monitor help channels and community discussions for documentation signals.",
        icon: <Hash className="w-6 h-6" />,
        color: "from-indigo-500 to-indigo-600",
        connected: false,
    },
    {
        id: "slack",
        name: "Slack",
        description: "Track support threads and how-to queries across your Slack workspace.",
        icon: <MessageSquare className="w-6 h-6" />,
        color: "from-emerald-500 to-teal-600",
        connected: false,
    },
    {
        id: "zendesk",
        name: "Zendesk",
        description: "Cluster recurring support tickets to detect documentation gaps.",
        icon: <Headphones className="w-6 h-6" />,
        color: "from-green-500 to-emerald-600",
        connected: false,
    },
    {
        id: "gmail",
        name: "Gmail",
        description: "Scan labeled emails for recurring feedback patterns and feature requests.",
        icon: <Mail className="w-6 h-6" />,
        color: "from-red-500 to-rose-600",
        connected: false,
    },
];

const StepSupportSignals = () => {
    const [integrations, setIntegrations] = useState<Integration[]>(INITIAL_INTEGRATIONS);

    const toggleConnect = (id: string) => {
        setIntegrations((prev) =>
            prev.map((i) =>
                i.id === id ? { ...i, connected: !i.connected } : i
            )
        );
    };

    const connectedCount = integrations.filter((i) => i.connected).length;

    return (
        <div className="space-y-8">
            {/* Step Header */}
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Connect support signals
                    </h2>
                    <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 rounded-full border border-blue-200 dark:border-blue-500/20">
                        Optional
                    </span>
                </div>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Connect external channels so FluentDocs can detect post-release documentation drift from support conversations and tickets. You can always add these later.
                </p>
            </div>

            {/* Integration Cards */}
            <div className="grid sm:grid-cols-2 gap-4">
                {integrations.map((integration) => (
                    <div
                        key={integration.id}
                        className={`relative bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm transition-all duration-200 ${integration.connected
                                ? "border-emerald-300 dark:border-emerald-500/30 ring-1 ring-emerald-200 dark:ring-emerald-500/20"
                                : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                            }`}
                    >
                        <div className="flex items-start gap-4">
                            <div
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${integration.color} flex items-center justify-center text-white shadow-lg shrink-0`}
                            >
                                {integration.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {integration.name}
                                    </h3>
                                    {integration.connected && (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                                    {integration.description}
                                </p>
                                <button
                                    onClick={() => toggleConnect(integration.id)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${integration.connected
                                            ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-500/10 hover:text-blue-600 dark:hover:text-blue-400"
                                        }`}
                                >
                                    {integration.connected ? (
                                        "Connected"
                                    ) : (
                                        <>
                                            Connect
                                            <ArrowRight className="w-3 h-3" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Status */}
            {connectedCount > 0 && (
                <div className="flex items-center gap-2 px-4 py-3 bg-emerald-50 dark:bg-emerald-500/5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <p className="text-sm text-emerald-800 dark:text-emerald-400">
                        <span className="font-semibold">{connectedCount}</span> integration{connectedCount !== 1 ? "s" : ""} connected. You can configure channel filters later in Settings.
                    </p>
                </div>
            )}
        </div>
    );
};

export default StepSupportSignals;
