"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { PanelLeftClose, PanelRightClose, PanelLeftOpen, PanelRightOpen } from "lucide-react";

interface ResizablePanesProps {
    leftPane: React.ReactNode;
    rightPane: React.ReactNode;
    leftLabel?: string;
    rightLabel?: string;
    defaultLeftWidth?: number; // Percentage (0-100), default 50
    minPaneWidth?: number; // Minimum percentage, default 20
}

const ResizablePanes: React.FC<ResizablePanesProps> = ({
    leftPane,
    rightPane,
    leftLabel = "Editor",
    rightLabel = "Preview",
    defaultLeftWidth = 50,
    minPaneWidth = 20,
}) => {
    const [leftWidth, setLeftWidth] = useState(defaultLeftWidth);
    const [hiddenPane, setHiddenPane] = useState<"left" | "right" | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Handle drag to resize panes
    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    useEffect(() => {
        if (!isDragging) return;

        const handleMouseMove = (e: MouseEvent) => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const newLeftWidth = ((e.clientX - rect.left) / rect.width) * 100;
            // Clamp between min and max
            const clamped = Math.min(Math.max(newLeftWidth, minPaneWidth), 100 - minPaneWidth);
            setLeftWidth(clamped);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        document.addEventListener("mousemove", handleMouseMove);
        document.addEventListener("mouseup", handleMouseUp);

        return () => {
            document.removeEventListener("mousemove", handleMouseMove);
            document.removeEventListener("mouseup", handleMouseUp);
        };
    }, [isDragging, minPaneWidth]);

    // Toggle hiding a pane
    const toggleHideLeft = () => {
        setHiddenPane(hiddenPane === "left" ? null : "left");
    };

    const toggleHideRight = () => {
        setHiddenPane(hiddenPane === "right" ? null : "right");
    };

    return (
        <div ref={containerRef} className="flex-1 flex h-full min-w-0 relative">
            {/* Left pane */}
            {hiddenPane !== "left" && (
                <div
                    className="h-full min-w-0 overflow-hidden relative"
                    style={{ width: hiddenPane === "right" ? "100%" : `${leftWidth}%` }}
                >
                    {leftPane}

                    {/* Hide left pane button (inside left pane, right edge) */}
                    {hiddenPane !== "right" && (
                        <button
                            onClick={toggleHideLeft}
                            className="absolute top-2 right-2 p-1  rounded-md bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-50 hover:opacity-100 focus:opacity-100 transition-opacity z-10"
                            title={`Hide ${leftLabel}`}
                        >
                            <PanelLeftClose className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}

            {/* Show left pane button (when left is hidden) */}
            {hiddenPane === "left" && (
                <button
                    onClick={toggleHideLeft}
                    className="shrink-0 flex items-center justify-center w-8 h-full border-r border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title={`Show ${leftLabel}`}
                >
                    <PanelLeftOpen className="w-4 h-4" />
                </button>
            )}

            {/* Drag handle between panes */}
            {hiddenPane === null && (
                <div
                    onMouseDown={handleMouseDown}
                    className={`shrink-0 w-2 cursor-col-resize flex items-center justify-center group transition-colors ${isDragging ? "bg-blue-100 dark:bg-blue-500/20" : "hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                >
                    <div className={`w-0.5 h-8 rounded-full transition-colors ${isDragging ? "bg-blue-500" : "bg-slate-300 dark:bg-slate-600 group-hover:bg-slate-400 dark:group-hover:bg-slate-500"
                        }`} />
                </div>
            )}

            {/* Right pane */}
            {hiddenPane !== "right" && (
                <div
                    className="h-full min-w-0 overflow-hidden relative"
                    style={{ width: hiddenPane === "left" ? "100%" : `${100 - leftWidth}%` }}
                >
                    {rightPane}

                    {/* Hide right pane button (inside right pane, left edge) */}
                    {hiddenPane !== "left" && (
                        <button
                            onClick={toggleHideRight}
                            className="absolute top-2 left-2 p-1 rounded-md bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 opacity-50 hover:opacity-100 focus:opacity-100 transition-opacity z-10"
                            title={`Hide ${rightLabel}`}
                        >
                            <PanelRightClose className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}

            {/* Show right pane button (when right is hidden) */}
            {hiddenPane === "right" && (
                <button
                    onClick={toggleHideRight}
                    className="shrink-0 flex items-center justify-center w-8 h-full border-l border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    title={`Show ${rightLabel}`}
                >
                    <PanelRightOpen className="w-4 h-4" />
                </button>
            )}

            {/* Overlay during drag to prevent iframe/editor interference */}
            {isDragging && <div className="fixed inset-0 z-50 cursor-col-resize" />}
        </div>
    );
};

export default ResizablePanes;
