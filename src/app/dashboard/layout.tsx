"use client";

import React, { useState } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const pathname = usePathname();

    // Check if we are on a draft editor page
    const isDraftEditor = pathname?.includes("/dashboard/drafts/");

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            {/* Sidebar - Hidden on draft editor pages */}
            {!isDraftEditor && (
                <DashboardSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
            )}

            {/* Main Content Pane */}
            <div className={`${!isDraftEditor ? "lg:pl-72" : ""} flex flex-col min-h-screen`}>

                {/* Mobile Header - Also hide on draft editor pages as they have their own toolbar */}
                {!isDraftEditor && (
                    <header className="lg:hidden flex items-center h-16 px-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0 sticky top-0 z-30">
                        <button
                            onClick={() => setIsSidebarOpen(true)}
                            className="p-2 -ml-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="mx-auto font-bold text-lg text-slate-900 dark:text-white">
                            FluentDocs
                        </div>
                        <div className="w-6" /> {/* Spacer for centering */}
                    </header>
                )}

                {/* Page Content */}
                <main className={`flex-1 ${!isDraftEditor ? "p-4 md:p-8 w-full max-w-7xl mx-auto" : "w-full h-screen overflow-hidden"}`}>
                    {children}
                </main>
            </div>
        </div>
    );
}
