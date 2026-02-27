"use client";

import React, { useState } from "react";
import { Github, CheckCircle2, ExternalLink, Shield } from "lucide-react";
import Button from "@/components/Button";

const StepInstallApp = () => {
    const [isInstalled, setIsInstalled] = useState(false);

    return (
        <div className="space-y-8">
            {/* Step Header */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Install the FluentDocs GitHub App
                </h2>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    FluentDocs connects to your GitHub organization to monitor pull requests, detect API changes, and generate documentation suggestions automatically.
                </p>
            </div>

            {/* Install Card */}
            <div className="relative group">
                <div className="absolute -inset-px bg-gradient-to-r from-blue-600/20 to-cyan-500/20 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm">
                    {!isInstalled ? (
                        <div className="flex flex-col items-center text-center py-6">
                            <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-6 ring-1 ring-slate-200 dark:ring-slate-700">
                                <Github className="w-10 h-10 text-slate-700 dark:text-slate-300" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                                Connect your GitHub organization
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 max-w-md">
                                You&apos;ll be redirected to GitHub to authorize and install the FluentDocs app on your selected repositories.
                            </p>
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={() => setIsInstalled(true)}
                            >
                                <Github className="w-5 h-5" />
                                Install FluentDocs on GitHub
                                <ExternalLink className="w-4 h-4 ml-1 opacity-50" />
                            </Button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center text-center py-6">
                            <div className="w-20 h-20 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-6 ring-1 ring-emerald-200 dark:ring-emerald-500/30">
                                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                                Successfully connected!
                            </h3>

                            {/* Mock Org Card */}
                            <div className="mt-4 flex items-center gap-4 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                                    A
                                </div>
                                <div className="text-left">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        Acme Corp
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        12 repositories available
                                    </p>
                                </div>
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Permissions Info */}
            <div className="flex items-start gap-4 p-5 bg-blue-50/50 dark:bg-blue-500/5 rounded-xl border border-blue-100 dark:border-blue-500/10">
                <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Minimal permissions, maximum security
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        FluentDocs only requests read access to code and pull requests. We never push code to your repositories without explicit approval.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StepInstallApp;
