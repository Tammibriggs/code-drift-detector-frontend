"use client";

import React, { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
    Scan,
    GitBranch,
    FileText,
    AlertTriangle,
    CheckCircle2,
    Users,
    Mail,
    ArrowRight,
    Loader2,
} from "lucide-react";
import Button from "@/components/Button";
import { RepoConfig } from "@/components/onboarding/StepRepoMapping";

type ScanResult = {
    id: string;
    title: string;
    severity: "critical" | "high" | "medium";
    source: string;
    description: string;
};

const MOCK_RESULTS: ScanResult[] = [
    {
        id: "1",
        title: "Undocumented auth-gate middleware",
        severity: "critical",
        source: "acme-api / PR #42",
        description: "New authentication middleware added without corresponding documentation for the /auth/* endpoints.",
    },
    {
        id: "2",
        title: "Breaking change in /users response schema",
        severity: "high",
        source: "acme-api / PR #38",
        description: "The `user.preferences` field was renamed to `user.settings`. Existing SDK guides reference the old field name.",
    },
    {
        id: "3",
        title: "New rate-limiting headers undocumented",
        severity: "medium",
        source: "acme-api / PR #35",
        description: "Rate limit headers (X-RateLimit-*) were added but are not mentioned in the API overview docs.",
    },
];

const SEVERITY_STYLES = {
    critical: {
        bg: "bg-red-50 dark:bg-red-500/10",
        text: "text-red-700 dark:text-red-400",
        border: "border-red-200 dark:border-red-500/20",
        dot: "bg-red-500",
        label: "Critical",
    },
    high: {
        bg: "bg-orange-50 dark:bg-orange-500/10",
        text: "text-orange-700 dark:text-orange-400",
        border: "border-orange-200 dark:border-orange-500/20",
        dot: "bg-orange-500",
        label: "High",
    },
    medium: {
        bg: "bg-yellow-50 dark:bg-yellow-500/10",
        text: "text-yellow-700 dark:text-yellow-400",
        border: "border-yellow-200 dark:border-yellow-500/20",
        dot: "bg-yellow-500",
        label: "Medium",
    },
};

interface StepFirstScanProps {
    repos: RepoConfig[];
}

const StepFirstScan = ({ repos }: StepFirstScanProps) => {
    const [scanState, setScanState] = useState<"idle" | "saving" | "scanning" | "complete" | "error">("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const { update: updateSession } = useSession();
    const router = useRouter();

    const startScan = async () => {
        setScanState("saving");

        try {
            // Only send repos that are selected
            const selectedRepos = repos.filter((r) => r.selected);

            if (selectedRepos.length === 0) {
                setErrorMessage("No repositories selected. Please go back and select at least one.");
                setScanState("error");
                return;
            }

            const response = await fetch("/api/repos/mapping", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repos: selectedRepos }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Failed to save repository mappings.");
            }

            // Move to scanning phase once saved
            setScanState("scanning");

            // Mock scan delay for MVP
            setTimeout(() => setScanState("complete"), 2500);

        } catch (error: any) {
            console.error("Error starting scan:", error);
            setErrorMessage(error.message || "An unexpected error occurred.");
            setScanState("error");
        }
    };

    return (
        <div className="space-y-8">
            {/* Step Header */}
            <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                    Run your first scan
                </h2>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
                    FluentDocs will analyze your selected repositories to find existing documentation gaps. This typically takes under a minute.
                </p>
            </div>

            {/* Setup Summary */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-4">
                    Setup summary
                </h3>
                <div className="grid sm:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <GitBranch className="w-5 h-5 text-blue-500 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">3 repos</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Monitored</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <FileText className="w-5 h-5 text-cyan-500 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">2 mappings</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Code → Docs</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                        <Mail className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">1 signal</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Connected</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Scan Area */}
            {scanState === "idle" && (
                <div className="relative group">
                    <div className="absolute -inset-px bg-gradient-to-r from-blue-600/20 to-cyan-500/20 rounded-2xl blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 shadow-sm flex flex-col items-center text-center">
                        <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-6 ring-1 ring-blue-200 dark:ring-blue-500/30">
                            <Scan className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                            Ready to scan and save configuration
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-8">
                            We&apos;ll save your repository mapping configuration and run an initial check for documentation drift.
                        </p>
                        <Button variant="glow" size="lg" onClick={startScan}>
                            <Scan className="w-5 h-5" />
                            Run Initial Scan
                        </Button>
                    </div>
                </div>
            )}

            {scanState === "error" && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-2xl p-12 shadow-sm flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center mb-6 ring-1 ring-red-200 dark:ring-red-500/30">
                        <AlertTriangle className="w-10 h-10 text-red-600 dark:text-red-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-red-900 dark:text-red-400 mb-2">
                        Configuration Error
                    </h3>
                    <p className="text-sm text-red-700 dark:text-red-300 max-w-sm mb-8">
                        {errorMessage}
                    </p>
                    <Button variant="outline" size="lg" onClick={() => setScanState("idle")}>
                        Try Again
                    </Button>
                </div>
            )}

            {(scanState === "saving" || scanState === "scanning") && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 shadow-sm flex flex-col items-center text-center">
                    <div className="w-20 h-20 rounded-2xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-6 ring-1 ring-blue-200 dark:ring-blue-500/30">
                        <Loader2 className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-spin" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                        {scanState === "saving" ? "Saving configuration..." : "Scanning repositories..."}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                        {scanState === "saving"
                            ? "Finalizing your mapping and preparing the data..."
                            : "Analyzing pull requests, checking API surface changes, and detecting documentation gaps."}
                    </p>
                    <div className="w-64 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-blue-600 to-cyan-500 rounded-full animate-pulse w-2/3" />
                    </div>
                </div>
            )}

            {scanState === "complete" && (
                <div className="space-y-4">
                    {/* Results Header */}
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                            Scan complete — {MOCK_RESULTS.length} suggestions found
                        </h3>
                    </div>

                    {/* Results List */}
                    <div className="space-y-3">
                        {MOCK_RESULTS.map((result) => {
                            const severity = SEVERITY_STYLES[result.severity];
                            return (
                                <div
                                    key={result.id}
                                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="mt-0.5 shrink-0">
                                            <AlertTriangle className={`w-5 h-5 ${severity.text}`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                                                    {result.title}
                                                </h4>
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${severity.bg} ${severity.text} ${severity.border} border`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${severity.dot}`} />
                                                    {severity.label}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                                                {result.description}
                                            </p>
                                            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                                                {result.source}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Go to Dashboard CTA - shown only when scan is complete */}
            {scanState === "complete" && (
                <div className="flex justify-center">
                    <Button
                        variant="glow"
                        size="lg"
                        onClick={async () => {
                            // Refresh the session to pick up the isOnboarded flag
                            await updateSession();
                            router.push("/dashboard");
                        }}
                    >
                        Go to Dashboard
                        <ArrowRight className="w-5 h-5" />
                    </Button>
                </div>
            )}

            {/* Invite Team CTA */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-500/5 dark:to-cyan-500/5 border border-blue-200 dark:border-blue-500/20 rounded-xl p-6 flex items-center gap-5">
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center shrink-0 shadow-sm">
                    <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-0.5">
                        Invite your team
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Add team members to collaborate on documentation updates. You can manage roles in Settings.
                    </p>
                </div>
                <Button variant="outline" size="sm">
                    Invite
                    <ArrowRight className="w-3.5 h-3.5" />
                </Button>
            </div>
        </div>
    );
};

export default StepFirstScan;
