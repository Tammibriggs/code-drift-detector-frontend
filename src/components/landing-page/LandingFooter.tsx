"use client";

import React from "react";
import Image from "next/image";

const LandingFooter = () => {
    return (
        <footer className="bg-slate-50 dark:bg-slate-950 pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-slate-200 dark:border-slate-900">
                <div className="flex items-center gap-2">
                    <Image
                        src="/fluent-docs-icon.png"
                        alt="FluentDocs Icon"
                        width={25}
                        height={25}
                    />
                    <span className="text-slate-900 dark:text-slate-300 font-semibold">FluentDocs</span>
                </div>
                <div className="text-slate-500 dark:text-slate-600 text-sm">
                    © {new Date().getFullYear()} FluentDocs AI. All rights reserved.
                </div>
                <div className="flex gap-6 text-slate-400 dark:text-slate-500">
                    <a
                        href="https://x.com/dev_briggs"
                        className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        title="X"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            viewBox="0 0 256 256"
                        >
                            <path d="M214.75,211.71l-62.6-98.38,61.77-67.95a8,8,0,0,0-11.84-10.76L143.24,99.34,102.75,35.71A8,8,0,0,0,96,32H48a8,8,0,0,0-6.75,12.3l62.6,98.37-61.77,68a8,8,0,1,0,11.84,10.76l58.84-64.72,40.49,63.63A8,8,0,0,0,160,224h48a8,8,0,0,0,6.75-12.29ZM164.39,208,62.57,48h29L193.43,208Z"></path>
                        </svg>
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default LandingFooter;
