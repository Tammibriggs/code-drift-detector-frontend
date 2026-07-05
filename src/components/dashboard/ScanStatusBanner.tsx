"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, RefreshCw, Loader2, X } from "lucide-react";
import Button from "@/components/Button";

interface ScanStatus {
    status: "idle" | "pending" | "running" | "complete" | "error";
    progress: number;
    phase: string | null;
    error: string | null;
}

interface ScanStatusBannerProps {
    initialStatus: ScanStatus;
}

const PHASE_LABELS: { [key: string]: string } = {
    queued: "Queued in scan runner...",
    clone_repos: "Cloning repositories...",
    extract_code: "Extracting code structures...",
    extracting_references: "Extracting documentation references...",
    reconcile: "Reconciling code and documentation...",
    analyzing_coverage: "Analyzing documentation coverage...",
    computing_health_score: "Computing project health score...",
};

export default function ScanStatusBanner({ initialStatus }: ScanStatusBannerProps) {
    const [scan, setScan] = useState<ScanStatus>(initialStatus);
    const [dismissed, setDismissed] = useState(false);
    const [retrying, setRetrying] = useState(false);

    useEffect(() => {
        // If status is complete or error or idle, we don't need to poll
        if (scan.status === "idle" || scan.status === "complete" || scan.status === "error") {
            // But if it just completed, auto-dismiss after 5 seconds
            if (scan.status === "complete") {
                const timer = setTimeout(() => {
                    setDismissed(true);
                }, 5000);
                return () => clearTimeout(timer);
            }
            return;
        }

        // Poll every 4 seconds for progress
        const interval = setInterval(async () => {
            try {
                const res = await fetch("/api/project/scan-status");
                if (res.ok) {
                    const data = await res.json();
                    setScan(data);
                }
            } catch (err) {
                console.error("Failed to poll scan status:", err);
            }
        }, 20000);

        return () => clearInterval(interval);
    }, [scan.status]);

    const handleRetry = async () => {
        if (retrying) return;
        setRetrying(true);
        try {
            const res = await fetch("/api/project/scan-status", {
                method: "POST",
            });
            if (res.ok) {
                const data = await res.json();
                // Reset state to show pending immediately
                setScan({
                    status: "pending",
                    progress: 0,
                    phase: "queued",
                    error: null,
                });
                setDismissed(false);
            } else {
                const data = await res.json();
                alert(data.message || "Failed to trigger scan retry.");
            }
        } catch (err) {
            console.error("Failed to retry scan:", err);
            alert("An unexpected error occurred during retry.");
        } finally {
            setRetrying(false);
        }
    };

    if (dismissed || scan.status === "idle") {
        return null;
    }

    // Determine banner theme based on state
    let bgStyle = "";
    let borderStyle = "";
    let iconColor = "";
    let textColor = "";

    if (scan.status === "complete") {
        bgStyle = "bg-emerald-50/90 dark:bg-emerald-950/20 backdrop-blur-md";
        borderStyle = "border-emerald-100 dark:border-emerald-500/20";
        iconColor = "text-emerald-500";
        textColor = "text-emerald-800 dark:text-emerald-300";
    } else if (scan.status === "error") {
        bgStyle = "bg-rose-50/90 dark:bg-rose-950/20 backdrop-blur-md";
        borderStyle = "border-rose-100 dark:border-rose-500/20";
        iconColor = "text-rose-500";
        textColor = "text-rose-800 dark:text-rose-300";
    } else {
        // Pending / Running
        bgStyle = "bg-blue-50/90 dark:bg-blue-950/20 backdrop-blur-md";
        borderStyle = "border-blue-100 dark:border-blue-500/20";
        iconColor = "text-blue-500";
        textColor = "text-blue-800 dark:text-blue-300";
    }

    const currentPhaseText = scan.phase ? (PHASE_LABELS[scan.phase] || scan.phase) : "Processing...";

    return (
        <div className={`transition-all duration-300 border-b ${borderStyle} ${bgStyle}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="mt-0.5 shrink-0">
                        {scan.status === "complete" ? (
                            <CheckCircle2 className={`w-5 h-5 ${iconColor}`} />
                        ) : scan.status === "error" ? (
                            <AlertTriangle className={`w-5 h-5 ${iconColor}`} />
                        ) : (
                            <Loader2 className={`w-5 h-5 ${iconColor} animate-spin`} />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <p className={`text-sm font-semibold leading-5 ${textColor}`}>
                                {scan.status === "complete" && "Initial documentation scan complete!"}
                                {scan.status === "error" && "Repository scan failed"}
                                {(scan.status === "pending" || scan.status === "running") && "Analyzing repositories..."}
                            </p>
                            {(scan.status === "pending" || scan.status === "running") && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300">
                                    {scan.progress}%
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {scan.status === "complete" && "All traceability links mapped. Explore suggestions below."}
                            {scan.status === "error" && (scan.error || "An error occurred during code analysis.")}
                            {(scan.status === "pending" || scan.status === "running") && currentPhaseText}
                        </p>

                        {/* Progress Bar */}
                        {(scan.status === "pending" || scan.status === "running") && (
                            <div className="mt-2 w-full max-w-lg bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                                <div
                                    className="bg-blue-600 dark:bg-blue-500 h-1.5 rounded-full transition-all duration-500 ease-out"
                                    style={{ width: `${scan.progress}%` }}
                                />
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    {scan.status === "error" && (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={handleRetry}
                            disabled={retrying}
                            className="bg-rose-600 hover:bg-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400 border-none text-white text-xs py-1.5 px-3 flex items-center gap-1.5"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
                            Retry Scan
                        </Button>
                    )}
                    <button
                        onClick={() => setDismissed(true)}
                        className="p-1 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
