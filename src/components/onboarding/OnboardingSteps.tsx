"use client";

import React, { useState, useEffect } from "react";
import { Check, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import StepInstallApp from "@/components/onboarding/StepInstallApp";
import StepRepoMapping, { RepoConfig, DocTargetConfig } from "@/components/onboarding/StepRepoMapping";

const STEPS = [
    { number: 1, label: "Install App", description: "Connect GitHub" },
    { number: 2, label: "Repositories", description: "Select & map repos" },
];

const OnboardingSteps = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [completedSteps, setCompletedSteps] = useState<number[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isCheckingStatus, setIsCheckingStatus] = useState(true);
    const router = useRouter();

    // Lifted State
    const [isAppInstalled, setIsAppInstalled] = useState(false);
    const [repos, setRepos] = useState<RepoConfig[]>([]);
    const [targetConfigs, setTargetConfigs] = useState<DocTargetConfig[]>([]);

    useEffect(() => {
        const checkOnboardingStatus = async () => {
            try {
                const res = await fetch("/api/project");
                if (res.ok) {
                    const project = await res.json();
                    if (project.onboardingCompletedAt || project.initialScanStatus?.status === "complete") {
                        router.replace("/dashboard");
                        return; // Keep loading spinner active while redirecting
                    }
                }
            } catch (err) {
                console.error("Failed to check onboarding status:", err);
            }
            setIsCheckingStatus(false);
        };
        checkOnboardingStatus();
    }, [router]);

    const isStepValid = () => {
        switch (currentStep) {
            case 1:
                return isAppInstalled;
            case 2:
                const selectedRepos = repos.filter((r) => r.selected);
                if (selectedRepos.length === 0) return false;

                // All selected repos must have a valid configuration (e.g. source branch)
                const reposValid = selectedRepos.every((repo) => {
                    return !!repo.sourceBranch;
                });

                if (!reposValid) return false;

                // If any selected repo has "different" location, targetConfigs must be non-empty and valid
                const hasDifferent = selectedRepos.some(repo => repo.docsLocation === "different");
                if (hasDifferent) {
                    if (targetConfigs.length === 0) return false;
                    return targetConfigs.every(tc => !!tc.docsBranch);
                }

                return true;
            default:
                return true;
        }
    };

    const isContinueDisabled = !isStepValid();

    const goToNext = () => {
        if (isContinueDisabled) return;
        if (currentStep < 2) {
            setCompletedSteps((prev) =>
                prev.includes(currentStep) ? prev : [...prev, currentStep]
            );
            setCurrentStep((prev) => prev + 1);
        }
    };

    const goToPrev = () => {
        if (currentStep > 1) {
            setCurrentStep((prev) => prev - 1);
        }
    };

    const handleFinish = async () => {
        if (isContinueDisabled || isSaving) return;
        setIsSaving(true);

        try {
            const selectedRepos = repos.filter((r) => r.selected);
            const response = await fetch("/api/repos/mapping", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ repos: selectedRepos, targetConfigs }),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Failed to save repository mappings.");
            }

            // Redirect immediately to dashboard
            router.push("/dashboard");
        } catch (error: any) {
            console.error("Error saving repository mapping:", error);
            alert(error.message || "Failed to finish configuration.");
            setIsSaving(false);
        }
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <StepInstallApp
                        isInstalled={isAppInstalled}
                        setIsInstalled={setIsAppInstalled}
                    />
                );
            case 2:
                return (
                    <StepRepoMapping
                        repos={repos}
                        setRepos={setRepos}
                        targetConfigs={targetConfigs}
                        setTargetConfigs={setTargetConfigs}
                    />
                );
            default:
                return null;
        }
    };

    if (isCheckingStatus) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <p className="text-slate-500 dark:text-slate-400 text-sm animate-pulse font-medium">Checking onboarding status...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
            <header className="border-b border-slate-200 dark:border-slate-800/50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                                Set up FluentDocs
                            </h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                Estimated time: 3–5 minutes
                            </p>
                        </div>
                        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                            Step {currentStep} of {STEPS.length}
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="flex items-center gap-2">
                        {STEPS.map((step, index) => {
                            const isCompleted = completedSteps.includes(step.number);
                            const isCurrent = currentStep === step.number;
                            const isPast = step.number < currentStep;

                            return (
                                <React.Fragment key={step.number}>
                                    <button
                                        onClick={() => {
                                            if (isCompleted || isPast) setCurrentStep(step.number);
                                        }}
                                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-all duration-200 cursor-pointer ${isCurrent
                                            ? "bg-blue-50 dark:bg-blue-500/10 ring-1 ring-blue-200 dark:ring-blue-500/30"
                                            : isCompleted || isPast
                                                ? "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                                : "opacity-50 cursor-default"
                                            }`}
                                    >
                                        <div
                                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-all duration-200 ${isCompleted
                                                ? "bg-emerald-500 text-white"
                                                : isCurrent
                                                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                                                    : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                                                }`}
                                        >
                                            {isCompleted ? (
                                                <Check className="w-3.5 h-3.5" />
                                            ) : (
                                                step.number
                                            )}
                                        </div>
                                        <div className="hidden sm:block text-left">
                                            <p
                                                className={`text-xs font-semibold leading-tight ${isCurrent
                                                    ? "text-blue-700 dark:text-blue-400"
                                                    : "text-slate-700 dark:text-slate-300"
                                                    }`}
                                            >
                                                {step.label}
                                            </p>
                                            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight">
                                                {step.description}
                                            </p>
                                        </div>
                                    </button>
                                    {index < STEPS.length - 1 && (
                                        <div
                                            className={`flex-1 h-0.5 rounded-full transition-colors duration-300 ${isPast || isCompleted
                                                ? "bg-emerald-400 dark:bg-emerald-500"
                                                : "bg-slate-200 dark:bg-slate-700"
                                                }`}
                                        />
                                    )}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>
            </header>

            {/* Step Content */}
            <main className="flex-1 overflow-y-auto">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                    {renderStep()}
                </div>
            </main>

            {/* Footer Navigation */}
            <footer className="border-t border-slate-200 dark:border-slate-800/50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                    <div>
                        {currentStep > 1 && (
                            <Button variant="outline" onClick={goToPrev}>
                                <ArrowLeft className="w-4 h-4" />
                                Back
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        {currentStep < 2 ? (
                            <Button
                                variant="primary"
                                onClick={goToNext}
                                disabled={isContinueDisabled}
                            >
                                Continue
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        ) : (
                            <Button
                                variant="glow"
                                onClick={handleFinish}
                                disabled={isContinueDisabled || isSaving}
                            >
                                {isSaving ? "Saving..." : "Go to Dashboard"}
                                <ArrowRight className="w-4 h-4" />
                            </Button>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default OnboardingSteps;
