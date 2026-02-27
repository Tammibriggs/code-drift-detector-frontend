"use client";

import React from "react";
import { Zap } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

const LandingTestimonials = () => {
    return (
        <section className="py-24 bg-white dark:bg-slate-950 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <SectionBadge text="Social Proof" />
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-4">
                        Trusted by engineering leaders
                    </h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    <div className="p-8 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
                        <div className="flex gap-1 mb-4 text-amber-400">
                            {[...Array(5)].map((_, i) => <Zap key={i} className="w-4 h-4 fill-current" />)}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 italic mb-6">
                            "FluentDocs transformed how we handle documentation. We no longer ship features with missing setup guides. It's like having a dedicated tech writer in every PR."
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center font-bold text-blue-600">JD</div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Jane Doe</h4>
                                <p className="text-slate-500 text-xs">VP of Engineering at CloudScale</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
                        <div className="flex gap-1 mb-4 text-amber-400">
                            {[...Array(5)].map((_, i) => <Zap key={i} className="w-4 h-4 fill-current" />)}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 italic mb-6">
                            "The post-release monitoring is a game changer. We caught three major confusion points in our last release before they became massive support tickets."
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-500/20 flex items-center justify-center font-bold text-purple-600">AS</div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Alex Smith</h4>
                                <p className="text-slate-500 text-xs">CTO at TechFlow</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-8 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-200 dark:border-slate-800">
                        <div className="flex gap-1 mb-4 text-amber-400">
                            {[...Array(5)].map((_, i) => <Zap key={i} className="w-4 h-4 fill-current" />)}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 italic mb-6">
                            "Finally, documentation that treats code as infrastructure. Our technical debt has dropped significantly since we started using FluentDocs."
                        </p>
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-cyan-100 dark:bg-cyan-500/20 flex items-center justify-center font-bold text-cyan-600">MK</div>
                            <div>
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Mark Knight</h4>
                                <p className="text-slate-500 text-xs">Head of Platform at ScaleX</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LandingTestimonials;
