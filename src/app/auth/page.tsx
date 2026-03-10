"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Github, ArrowLeft, ShieldCheck, Zap, Lock } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { signIn } from "next-auth/react";
import Button from "@/components/Button";

export default function AuthPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/5 dark:bg-blue-600/10 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-[100px]" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                {/* Back to Home Link */}
                <Link
                    href="/"
                    className="inline-flex items-center text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white mb-8 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-0.5 transition-transform" />
                    Back to home
                </Link>

                {/* Login Card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none p-8 md:p-10">
                    {/* Header */}
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-14 h-14 bg-white dark:bg-slate-950 rounded-2xl mb-4 shadow-lg shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden">
                            <Image
                                src="/fluent-docs-icon.png"
                                alt="FluentDocs Icon"
                                width={40}
                                height={40}
                                className="object-contain"
                            />
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome to FluentDocs</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            Stop documentation drift. Start your free trial.
                        </p>
                    </div>

                    {/* Auth Buttons */}
                    <div className="space-y-4">
                        <Button
                            variant="outline"
                            onClick={() => signIn("github", { callbackUrl: "/onboarding" })}
                            className="w-full h-12 justify-center gap-3 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all font-medium text-slate-900 dark:text-white"
                        >
                            <Github className="w-5 h-5" />
                            Continue with GitHub
                        </Button>
                        <Button
                            variant="outline"
                            onClick={() => signIn("google", { callbackUrl: "/onboarding" })}
                            className="w-full h-12 justify-center gap-3 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all font-medium text-slate-900 dark:text-white"
                        >
                            <FcGoogle className="w-5 h-5" />
                            Continue with Google
                        </Button>
                    </div>

                    {/* Divider */}
                    <div className="my-8 flex items-center gap-4">
                        <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Secure Access</span>
                        <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                    </div>

                    {/* Value Props */}
                    <div className="space-y-4">
                        <div className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <ShieldCheck className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-tight">
                                <span className="font-semibold text-slate-900 dark:text-white">Privacy-first design.</span> We index code identifiers for traceability — your full source code is never stored. All data is encrypted.
                            </p>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Zap className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-tight">
                                <span className="font-semibold text-slate-900 dark:text-white">7-day free trial.</span> No credit card required to explore all pro features.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center mt-8 text-[11px] text-slate-500 dark:text-slate-500 px-6">
                    By continuing, you agree to FluentDocs' {" "}
                    <Link href="/terms" className="underline hover:text-slate-800 dark:hover:text-slate-300">Terms of Service</Link> and {" "}
                    <Link href="/privacy" className="underline hover:text-slate-800 dark:hover:text-slate-300">Privacy Policy</Link>.
                </p>
            </div>
        </div>
    );
}
