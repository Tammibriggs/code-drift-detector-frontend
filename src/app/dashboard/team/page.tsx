"use client";

import React from "react";
import {
    Users,
    MoreHorizontal,
    Plus,
    Shield,
    ShieldCheck,
    UserCircle,
    Eye,
    Info
} from "lucide-react";
import Button from "@/components/Button";

export default function TeamPage() {
    return (
        <div className="space-y-8">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Team & Roles</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Manage your organization members and their access levels.
                    </p>
                </div>
                <Button variant="primary">
                    <Plus className="w-4 h-4 mr-1.5" /> Invite Member
                </Button>
            </div>

            <div className="space-y-6">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Users className="w-5 h-5 text-blue-500" />
                    <h2 className="font-semibold text-slate-900 dark:text-white">Members (4)</h2>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                            <tr>
                                <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">User</th>
                                <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Role</th>
                                <th className="px-6 py-3 font-medium text-slate-500 dark:text-slate-400">Joined</th>
                                <th className="px-6 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                            {[
                                { name: "Tammi Briggs", email: "tammi@fluentdocs.ai", role: "Owner", joined: "Oct 12, 2025" },
                                { name: "John Doe", email: "john@fluentdocs.ai", role: "Admin", joined: "Nov 4, 2025" },
                                { name: "Sarah Smith", email: "sarah@fluentdocs.ai", role: "Editor", joined: "Dec 1, 2025" },
                                { name: "Mike Chen", email: "mike@fluentdocs.ai", role: "Viewer", joined: "Jan 15, 2026" },
                            ].map((user, i) => (
                                <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-semibold text-xs shrink-0">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 dark:text-white">{user.name}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${user.role === "Owner" ? "bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30" :
                                            user.role === "Admin" ? "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30" :
                                                user.role === "Editor" ? "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30" :
                                                    "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                                        {user.joined}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                                            <MoreHorizontal className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {/* Role Permissions Reference */}
                <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 mb-6">
                        <Info className="w-5 h-5 text-slate-400" />
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Role Permissions & Access Levels</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center mb-4">
                                <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Owner</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                                Full organizational control, billing management, and ability to delete the workspace.
                            </p>
                            <ul className="space-y-2">
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                                    Manage Billing & Subscription
                                </li>
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                                    All Administrative Privileges
                                </li>
                            </ul>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center mb-4">
                                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Admin</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                                Manage repositories, integrations, and instruction settings. Can invite/remove team members.
                            </p>
                            <ul className="space-y-2">
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                    Configure Integrations
                                </li>
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                    Manage Team Access
                                </li>
                            </ul>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mb-4">
                                <UserCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Editor</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                                Review and approve AI suggestions, manage repo settings, and edit agent instructions.
                            </p>
                            <ul className="space-y-2">
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                    Approve Suggestion Drafts
                                </li>
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                                    Customize AI Behavior
                                </li>
                            </ul>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                                <Eye className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                            </div>
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Viewer</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                                Read-only access to suggestions, analytics, and organizational settings.
                            </p>
                            <ul className="space-y-2">
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                                    View Analytics & Suggestions
                                </li>
                                <li className="flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                                    <div className="w-1 h-1 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                                    Cannot perform actions
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
