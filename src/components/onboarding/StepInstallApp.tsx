"use client";

import React, { useEffect, useState } from "react";
import { Github, CheckCircle2, ExternalLink, Shield, Loader2 } from "lucide-react";
import Button from "@/components/Button";
import Image from "next/image";

interface OrgInfo {
    name: string;
    avatarUrl: string;
}

interface StepInstallAppProps {
    isInstalled: boolean;
    setIsInstalled: React.Dispatch<React.SetStateAction<boolean>>;
}

const StepInstallApp = ({ isInstalled, setIsInstalled }: StepInstallAppProps) => {
    const [isChecking, setIsChecking] = useState(true);
    const [orgInfo, setOrgInfo] = useState<OrgInfo | null>(null);

    // On mount, check if the user already has a GitHub App installation
    useEffect(() => {
        const checkInstallation = async () => {
            try {
                const res = await fetch("/api/github/status");
                if (res.ok) {
                    const data = await res.json();
                    if (data.installed) {
                        setIsInstalled(true);
                        setOrgInfo({ name: data.orgName, avatarUrl: data.avatarUrl });
                    }
                }
            } catch (error) {
                console.error("Error checking installation status:", error);
            } finally {
                setIsChecking(false);
            }
        };

        checkInstallation();
    }, [setIsInstalled]);

    // Redirect user to the GitHub App installation page
    const handleInstall = () => {
        const appSlug = process.env.NEXT_PUBLIC_GITHUB_APP_SLUG;
        if (appSlug) {
            window.location.href = `https://github.com/apps/${appSlug}/installations/new`;
        } else {
            // Fallback: If app slug isn't set, open a generic GitHub Apps page
            console.error("NEXT_PUBLIC_GITHUB_APP_SLUG is not set.");
            alert("GitHub App is not configured. Please contact support.");
        }
    };

    if (isChecking) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    Checking for existing GitHub App installation...
                </p>
            </div>
        );
    }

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
                                onClick={handleInstall}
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

                            {/* Organization Card */}
                            <div className="mt-4 flex items-center gap-4 px-6 py-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                {orgInfo?.avatarUrl ? (
                                    <Image
                                        src={orgInfo.avatarUrl}
                                        alt={orgInfo.name || "Organization"}
                                        width={48}
                                        height={48}
                                        className="rounded-xl shadow-md"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-md">
                                        {(orgInfo?.name || "O")[0].toUpperCase()}
                                    </div>
                                )}
                                <div className="text-left">
                                    <p className="font-semibold text-slate-900 dark:text-white">
                                        {orgInfo?.name || "Your Organization"}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        GitHub App installed
                                    </p>
                                </div>
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 ml-auto" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Permissions Info */}
            <div className="p-6 bg-blue-50/50 dark:bg-blue-500/5 rounded-2xl border border-blue-100 dark:border-blue-500/20 space-y-5">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center shrink-0">
                        <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-300">
                        Why we need these permissions
                    </p>
                </div>

                <ul className="space-y-3.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    <li className="flex items-start gap-3">
                        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 w-40">Contents (R&W)</span>
                        <span>Analyzes code to detect undocumented changes; suggests updates via pull requests.</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 w-40">Pull Requests (R&W)</span>
                        <span>Checks PR diffs for documentation impact and leaves automated review suggestions.</span>
                    </li>
                    {/* <li className="flex items-start gap-3">
                        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 w-40">Issues (Read Only)</span>
                        <span>Scan issue discussions for support signals that reveal documentation gaps.</span>
                    </li> */}
                    <li className="flex items-start gap-3">
                        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 w-40">Checks (R&W)</span>
                        <span>Used to optionally prevent merging pull requests when a documentation gap is detected.</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <span className="font-bold text-slate-700 dark:text-slate-300 shrink-0 w-40">Metadata (Read Only)</span>
                        <span>Required by GitHub for all apps. Lets us list your repositories and receive webhook events. </span>
                    </li>
                </ul>

                <div className="mt-2 p-4 bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/10 rounded-xl flex items-center gap-3">
                    {/* <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" /> */}
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                        <span className="text-emerald-700 dark:text-emerald-400">We never push code without your explicit approval.</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StepInstallApp;
