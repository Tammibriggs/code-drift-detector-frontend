"use client";

import React from "react";
import { Quote } from "lucide-react";

const LandingQuote = () => {
    return (
        <section className="py-36 bg-slate-900 dark:bg-slate-900/50 border-y border-slate-800/50 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px] -translate-y-1/2" />

            <div className="max-w-5xl mx-auto px-4 relative z-10">
                <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center mb-8">
                        <Quote className="w-6 h-6 text-blue-400" />
                    </div>

                    <h2 className="text-2xl md:text-3xl lg:text-4xl font-medium text-slate-200 leading-tight md:leading-relaxed">
                        Most developers won’t wait for support when onboarding breaks. They leave.

                        <span className="text-white font-bold block mt-4">
                            Documentation integrity is your first line of retention.
                        </span>
                    </h2>
                </div>
            </div>
        </section>
    );
};

export default LandingQuote;
