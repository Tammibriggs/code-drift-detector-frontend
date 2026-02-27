"use client";

import React, { useState } from "react";
import {
    Save,
    History,
    AlertCircle,
    Info
} from "lucide-react";
import Button from "@/components/Button";

export default function AgentInstructionsPage() {
    const defaultMarkdown = `# Audience
Define who reads your technical documentation (e.g., senior engineers, frontend developers, devops teams).

# Writing Style
Set the tone and voice (e.g., professional, concise, direct).

# Terminology
Preferred terms to use and specific words to avoid.

# Structural Conventions
Required sections for doc types, frontmatter fields, or code example patterns.

# Policies
Rules for when specific docs must be updated (e.g., every breaking change needs a migration guide).

# Constraints
Items the AI must never include (e.g., internal hostnames, secrets, specific libraries).`;

    const [instructions, setInstructions] = useState(defaultMarkdown);

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Agent Instructions</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        Configure organization-wide rules for AI-generated documentation drafts.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="outline" className="text-slate-600 dark:text-slate-300">
                        <History className="w-4 h-4 mr-1.5" /> History
                    </Button>
                    <Button variant="primary">
                        <Save className="w-4 h-4 mr-1.5" /> Save Changes
                    </Button>
                </div>
            </div>

            {/* Notification/Info Banner */}
            <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 flex gap-3">
                <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-300">Repository Overrides Supported</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-400/80 mt-1">
                        These instructions apply to all repositories. You can extend or override them per-repository by placing a
                        <code className="bg-white/50 dark:bg-black/20 px-1.5 py-0.5 rounded mx-1 text-xs">.fluentdocs/instructions.md</code>
                        file in the repository root.
                    </p>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden min-h-[600px] flex flex-col">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Markdown Editor</span>
                    </div>
                </div>

                <div className="flex-1 p-0 relative">
                    <textarea
                        className="w-full h-full min-h-[500px] p-8 bg-transparent outline-none resize-none text-slate-700 dark:text-slate-300 font-mono text-sm leading-relaxed"
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        placeholder="Type your agent instructions in markdown format..."
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                <AlertCircle className="w-4 h-4 text-slate-400" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    Changes saved here affect all documentation drafted by the AI agent across your organization.
                </p>
            </div>
        </div>
    );
}
