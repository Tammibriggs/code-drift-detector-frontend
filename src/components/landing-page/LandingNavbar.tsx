"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Github, Sun, Moon, LayoutDashboard, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { useSession, signOut } from "next-auth/react";

function ThemeToggle() {
    const [mounted, setMounted] = useState(false);
    const { theme, setTheme, resolvedTheme } = useTheme();

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="w-8 h-8 rounded-full" />;
    }

    return (
        <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="p-2 rounded-full text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
            aria-label="Toggle theme"
        >
            {resolvedTheme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
    );
}

const LandingNavbar = () => {
    const { data: session } = useSession();

    return (
        <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800/50 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3 group">
                    <Image
                        src="/fluent-docs-icon.png"
                        alt="FluentDocs Icon"
                        width={32}
                        height={32}
                    />
                    <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
                        FluentDocs
                    </span>
                </Link>
                <div className="hidden md:flex items-center gap-8">
                    <a
                        href="#pillars"
                        className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        Platform
                    </a>
                    <a
                        href="#problem"
                        className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        Why Us
                    </a>
                    <a
                        href="#how-it-works"
                        className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        Workflow
                    </a>
                    <a
                        href="#pricing"
                        className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                        Pricing
                    </a>
                </div>
                <div className="flex items-center gap-3">
                    {/* <ThemeToggle /> */}
                    <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-100 dark:bg-slate-900/50 rounded-full border border-slate-200 dark:border-slate-800/50">
                        {session ? (
                            <div className="flex items-center gap-4">
                                <Link
                                    href={(session.user as any)?.isOnboarded ? "/dashboard" : "/onboarding"}
                                    className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:text-blue-700 transition-colors flex items-center gap-2"
                                >
                                    <LayoutDashboard className="w-4 h-4" />
                                    {(session.user as any)?.isOnboarded ? "Dashboard" : "Onboarding"}
                                </Link>
                                <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
                                <div className="flex items-center gap-2 group cursor-pointer relative">
                                    <Image
                                        src={session.user?.image || "/default-avatar.png"}
                                        alt="User Avatar"
                                        width={28}
                                        height={28}
                                        className="rounded-full ring-2 ring-slate-100 dark:ring-slate-800 overflow-hidden"
                                    />
                                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                                        {session.user?.name?.split(' ')[0]}
                                    </span>
                                    <button
                                        onClick={() => signOut({ callbackUrl: "/" })}
                                        className="ml-2 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                                        title="Sign out"
                                    >
                                        <LogOut className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <Link
                                href="/auth"
                                className="text-sm cursor-pointer font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 flex items-center dark:hover:text-slate-200"
                            >
                                <Github className="w-4 h-4 mr-2" />
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar;
