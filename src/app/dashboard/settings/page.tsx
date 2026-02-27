"use client";

import React, { useState } from "react";
import {
    Building,
    CreditCard
} from "lucide-react";
import Button from "@/components/Button";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState("general");

    return (
        <div className="space-y-8">
            {/* Header section */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Organization Settings</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Manage your organization's general preferences and billing.
                </p>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-6 border-b border-slate-200 dark:border-slate-800">
                <button
                    onClick={() => setActiveTab("general")}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "general"
                        ? "border-blue-500 text-blue-600 dark:text-blue-400"
                        : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                        }`}
                >
                    General
                </button>
                <button
                    onClick={() => setActiveTab("billing")}
                    className={`pb-3 text-sm font-medium border-b-2 transition-colors ${activeTab === "billing"
                        ? "border-blue-500 text-blue-600 dark:text-blue-400"
                        : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                        }`}
                >
                    Billing
                </button>
            </div>

            {/* Tab Panels */}
            {activeTab === "general" && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl">
                        <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 mb-6">
                            <Building className="w-5 h-5 text-blue-500" />
                            <h2 className="font-semibold text-slate-900 dark:text-white">Profile</h2>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Organization Name</label>
                                <input type="text" defaultValue="Acme Corp" className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-shadow" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Company Slug</label>
                                <input type="text" defaultValue="acme-corp" disabled className="w-full bg-slate-50 dark:bg-slate-800/50 text-slate-500 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm cursor-not-allowed" />
                            </div>
                            <Button variant="primary" className="mt-2">Save Changes</Button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === "billing" && (
                <div className="space-y-6">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm max-w-2xl">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                                <CreditCard className="w-5 h-5 text-emerald-500" />
                                <h2 className="font-semibold text-slate-900 dark:text-white">Current Plan</h2>
                            </div>
                            <span className="px-2.5 py-1 bg-linear-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold rounded-full shadow-sm">
                                Pro Plan
                            </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                            You are currently on the Pro plan, billed at $49/month. Your next billing date is <strong className="text-slate-900 dark:text-white">March 15, 2026</strong>.
                        </p>
                        <div className="flex gap-3">
                            <Button variant="outline">Manage Subscription</Button>
                            <Button variant="outline">View Invoices</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
