"use client";

import React, { useState } from "react";
import { Sparkles, X, Send, Loader2 } from "lucide-react";

interface AiRefinePopoverProps {
    isVisible: boolean; // Only show in Edit mode
}

const AiRefinePopover: React.FC<AiRefinePopoverProps> = ({ isVisible }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [instruction, setInstruction] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    if (!isVisible) return null;

    // Mock AI refinement — simulates sending instruction
    const handleSubmit = () => {
        if (!instruction.trim()) return;
        setIsLoading(true);
        // Simulate AI processing delay
        setTimeout(() => {
            setIsLoading(false);
            setInstruction("");
            setIsOpen(false);
        }, 1500);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    return (
        <div className="absolute bottom-4 left-4 z-20">
            {/* Popover panel */}
            {isOpen && (
                <div className="mb-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200">
                    {/* Header */}
                    <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                            AI Refinement
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Instruction hint */}
                    <div className="px-3 pt-2">
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                            Select text in the editor first, then describe how you want it refined.
                        </p>
                    </div>

                    {/* Text input */}
                    <div className="p-3">
                        <div className="flex items-end gap-2">
                            <textarea
                                value={instruction}
                                onChange={(e) => setInstruction(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="e.g., Make this more concise..."
                                rows={2}
                                disabled={isLoading}
                                className="flex-1 resize-none text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/50 disabled:opacity-50"
                            />
                            <button
                                onClick={handleSubmit}
                                disabled={!instruction.trim() || isLoading}
                                className="shrink-0 p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Send className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Floating action button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`p-3 rounded-full shadow-lg transition-all duration-200 ${isOpen
                        ? "bg-blue-600 text-white shadow-blue-500/30"
                        : "bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700 hover:shadow-xl hover:scale-105"
                    }`}
                title="AI Refinement"
            >
                <Sparkles className="w-5 h-5" />
            </button>
        </div>
    );
};

export default AiRefinePopover;
