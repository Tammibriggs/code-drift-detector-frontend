"use client";

import React from "react";
import { Package, BookOpen, Settings2, HelpCircle, Zap } from "lucide-react";

const DOC_TYPES = [
    {
        icon: Package,
        title: "SDK & Libraries",
        bgClass: "bg-blue-50 dark:bg-blue-500/10",
        iconClass: "text-blue-600 dark:text-blue-400",
        hoverClass: "group-hover:text-blue-600 dark:group-hover:text-blue-400"
    },
    {
        icon: BookOpen,
        title: "Tutorials & How-tos",
        bgClass: "bg-emerald-50 dark:bg-emerald-500/10",
        iconClass: "text-emerald-600 dark:text-emerald-400",
        hoverClass: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
    },
    {
        icon: Zap,
        title: "Integration Guides",
        bgClass: "bg-indigo-50 dark:bg-indigo-500/10",
        iconClass: "text-indigo-600 dark:text-indigo-400",
        hoverClass: "group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
    },
    {
        icon: Settings2,
        title: "Configuration & Setup",
        bgClass: "bg-amber-50 dark:bg-amber-500/10",
        iconClass: "text-amber-600 dark:text-amber-400",
        hoverClass: "group-hover:text-amber-600 dark:group-hover:text-amber-400"
    },
    {
        icon: HelpCircle,
        title: "Troubleshooting & FAQ",
        bgClass: "bg-rose-50 dark:bg-rose-500/10",
        iconClass: "text-rose-600 dark:text-rose-400",
        hoverClass: "group-hover:text-rose-600 dark:group-hover:text-rose-400"
    }
];

const LandingDocTypes = () => {
    return (
        <section className="pb-16 lg:pb-20 border-b border-slate-200 dark:border-slate-800/50 bg-white dark:bg-slate-950">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* 
                    Grid System Breakdown:
                    - Mobile: 2 cols base. Items 0-3 span 1, item 4 spans 2 (fills 3rd row).
                    - Tablet: 6 cols base. Items 0-2 span 2, items 3-4 span 3 (fills 2nd row).
                    - Desktop: 10 cols base. All items span 2 (fills 1 row).
                */}
                <div className="grid grid-cols-2 md:grid-cols-6 lg:grid-cols-10 gap-4">
                    {DOC_TYPES.map((type, index) => {
                        // Calculate spans per breakpoint
                        const mobileSpan = index === 4 ? "col-span-2" : "col-span-1";
                        const tabletSpan = index >= 3 ? "md:col-span-3" : "md:col-span-2";
                        const desktopSpan = "lg:col-span-2";

                        return (
                            <div
                                key={index}
                                className={`${mobileSpan} ${tabletSpan} ${desktopSpan} group relative flex flex-col items-center justify-center p-4 bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl hover:bg-white dark:hover:bg-slate-900 hover:shadow-md hover:border-blue-500/30 dark:hover:border-blue-400/30 transition-all duration-300`}
                            >
                                <div className={`p-2.5 rounded-xl ${type.bgClass} mb-3 group-hover:scale-110 transition-transform duration-300`}>
                                    <type.icon className={`w-5 h-5 ${type.iconClass}`} />
                                </div>
                                <span className={`text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 text-center ${type.hoverClass} transition-colors`}>
                                    {type.title}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default LandingDocTypes;
