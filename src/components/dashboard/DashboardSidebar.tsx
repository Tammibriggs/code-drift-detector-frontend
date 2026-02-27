"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    BarChart3,
    Settings,
    Plug,
    LogOut,
    Menu,
    X,
    FolderGit2,
    FileText,
    Users,
    Bot
} from "lucide-react";

const NAV_ITEMS = [
    {
        name: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard
    },
    {
        name: "Analytics",
        href: "/dashboard/analytics",
        icon: BarChart3
    },
    {
        name: "Repositories",
        href: "/dashboard/repositories",
        icon: FolderGit2
    },
    {
        name: "Integrations",
        href: "/dashboard/integrations",
        icon: Plug
    },
    {
        name: "Agent Instructions",
        href: "/dashboard/instructions",
        icon: Bot
    },
    {
        name: "Team",
        href: "/dashboard/team",
        icon: Users
    }
];

export default function DashboardSidebar({
    isOpen,
    setIsOpen
}: {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void
}) {
    const pathname = usePathname();

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 h-screen w-72 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
            >
                {/* Header */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    <Link href="/dashboard" className="flex items-center gap-2">
                        <div className="w-8 h-8 flex items-center justify-center shrink-0">
                            <Image
                                src="/fluent-docs-icon.png"
                                alt="FluentDocs Icon"
                                width={24}
                                height={24}
                                className="object-contain"
                            />
                        </div>
                        <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">FluentDocs</span>
                    </Link>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 -mr-2 text-slate-500 hover:text-slate-900 dark:hover:text-white lg:hidden rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Workspace Selector */}
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
                    <button className="flex items-center justify-between w-full px-4 py-2 text-sm text-left bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors">
                        <div className="flex items-center gap-3 truncate">
                            <div className="w-6 h-6 rounded-md bg-linear-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs shrink-0 pt-0.5">
                                A
                            </div>
                            <span className="font-medium text-slate-900 dark:text-slate-100 truncate">Acme Corp</span>
                        </div>
                        <svg className="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                        </svg>
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
                                    ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-medium"
                                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                                    }`}
                            >
                                <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                                    }`} />
                                <span>{item.name}</span>
                                {item.name === "Overview" && (
                                    <span className="ml-auto bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 py-0.5 px-2 rounded-full text-xs font-semibold">
                                        12
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Settings Bottom Nav */}
                <div className="px-3 pb-2">
                    <Link
                        href="/dashboard/settings"
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${pathname === "/dashboard/settings"
                            ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-medium"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
                            }`}
                    >
                        <Settings className={`w-5 h-5 shrink-0 transition-colors ${pathname === "/dashboard/settings" ? "text-blue-600 dark:text-blue-400" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                            }`} />
                        <span>Settings</span>
                    </Link>
                </div>

                {/* Footer User Profile */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
                    <button className="flex items-center gap-3 w-full px-2 py-2 text-left rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                        <img
                            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
                            alt="User avatar"
                            className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 ring-2 ring-transparent group-hover:ring-slate-300 dark:group-hover:ring-slate-700 transition-all shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">Tammi Briggs</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">tammi@fluentdocs.ai</p>
                        </div>
                        <LogOut className="w-4 h-4 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 shrink-0" />
                    </button>
                </div>
            </aside>
        </>
    );
}
