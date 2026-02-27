"use client";

import React from "react";
import { Github, MessageSquare, Mail, Slack } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

const IntegrationCard = ({ icon: Icon, title, description, iconColor, bgColor }: { icon: any, title: string, description: string, iconColor: string, bgColor: string }) => (
    <div className="group relative p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 dark:hover:border-blue-400/50 transition-all duration-500 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)]">
        <div className="flex flex-col gap-6">
            <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-500 shadow-lg shadow-${bgColor.split('-')[1]}-500/20`}>
                <Icon className={`w-7 h-7 ${iconColor}`} />
            </div>
            <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {title}
                    </h4>
                    <div className="flex items-center gap-2 px-2 py-1 bg-green-500/10 dark:bg-green-500/20 rounded-full">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-bold text-green-600 dark:text-green-400 uppercase tracking-wider">Live</span>
                    </div>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed">
                    {description}
                </p>
            </div>
        </div>

        {/* Subtle decorative line */}
        <div className="absolute bottom-0 left-6 right-6 h-px bg-linear-to-r from-transparent via-slate-200 dark:via-white/10 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700" />
    </div>
);

const LandingEcosystem = () => {
    return (
        <section id="ecosystem" className="py-24 bg-white dark:bg-slate-950 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/5 dark:bg-blue-400/5 rounded-full blur-[120px]" />
                <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="max-w-3xl mx-auto text-center mb-16">
                    <SectionBadge text="Integrations & Signals" />
                    <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mt-6 mb-8 tracking-tight leading-tight">
                        Operates across your <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-cyan-500 dark:from-blue-400 dark:to-cyan-400">engineering and support systems</span>
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 text-lg md:text-xl font-medium max-w-2xl mx-auto leading-relaxed">
                        Documentation drift does not start in docs. It starts in code and becomes visible in support tickets, Slack threads, and customer emails.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <IntegrationCard
                        icon={Github}
                        title="GitHub"
                        description="Monitor PRs, issues, and discussions for documentation impact."
                        iconColor="text-white"
                        bgColor="bg-slate-800"
                    />
                    <IntegrationCard
                        icon={MessageSquare}
                        title="Zendesk"
                        description="Turn common support queries into documentation updates and FAQ automatically."
                        iconColor="text-white"
                        bgColor="bg-emerald-500"
                    />
                    <IntegrationCard
                        icon={Slack}
                        title="Slack & Discord"
                        description="Listen for documentation requests and unresolved questions in technical channels."
                        iconColor="text-white"
                        bgColor="bg-purple-600"
                    />
                    <IntegrationCard
                        icon={Mail}
                        title="Customer Emails"
                        description="Analyze recurring feedback threads to identify gaps in your technical guides."
                        iconColor="text-white"
                        bgColor="bg-blue-600"
                    />
                </div>

                {/* Bottom CTA or Info */}
                <div className="mt-16 text-center">
                    <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
                        + 30 more integrations including Jira, Linear, and Notion coming soon
                    </p>
                </div>
            </div>
        </section>
    );
};

export default LandingEcosystem;
