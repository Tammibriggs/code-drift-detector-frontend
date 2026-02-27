"use client";

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { MergeView } from "@codemirror/merge";
import { EditorState } from "@codemirror/state";
import { EditorView, lineNumbers } from "@codemirror/view";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { useTheme } from "next-themes";

interface DiffReviewViewProps {
    originalContent: string; // The existing DocPage content
    draftContent: string; // The AI-generated draft content
}

export interface DiffReviewViewHandle {
    scrollToLine: (line: number) => void;
}

// Style ID used to inject/remove the MergeView highlight overrides
const MERGE_STYLE_ID = "cm-merge-highlight-overrides";

const DiffReviewView = forwardRef<DiffReviewViewHandle, DiffReviewViewProps>(
    ({ originalContent, draftContent }, ref) => {
        const containerRef = useRef<HTMLDivElement>(null);
        const mergeViewRef = useRef<MergeView | null>(null);
        const { resolvedTheme } = useTheme();

        // Expose scrollToLine to parent via ref
        useImperativeHandle(ref, () => ({
            scrollToLine: (line: number) => {
                const mergeView = mergeViewRef.current;
                if (!mergeView) return;

                // Scroll the right pane (AI draft side "b") to the target line
                const editorB = mergeView.b;
                const lineCount = editorB.state.doc.lines;
                const targetLine = Math.min(Math.max(1, line), lineCount);
                const lineInfo = editorB.state.doc.line(targetLine);

                editorB.dispatch({
                    effects: EditorView.scrollIntoView(lineInfo.from, { y: "start", yMargin: 60 }),
                });
            },
        }));

        // Inject a <style> tag for MergeView diff highlight colors.
        // This must be done via JS because Tailwind v4's CSS layer processing
        // strips global CSS rules that target CodeMirror's internal classes.
        useEffect(() => {
            if (document.getElementById(MERGE_STYLE_ID)) return;

            const isDark = resolvedTheme === "dark";
            const style = document.createElement("style");
            style.id = MERGE_STYLE_ID;
            style.textContent = `
                /* Deleted lines (left pane — original) */
                .cm-deletedLine {
                    background-color: ${isDark ? "rgba(239, 68, 68, 0.25)" : "rgba(239, 68, 68, 0.15)"} !important;
                }
                /* Inserted lines (right pane — draft) */
                .cm-insertedLine {
                    background-color: ${isDark ? "rgba(16, 185, 129, 0.25)" : "rgba(16, 185, 129, 0.15)"} !important;
                }
                /* Inline changed text */
                .cm-changedText {
                    background-color: ${isDark ? "rgba(250, 204, 21, 0.2)" : "rgba(250, 204, 21, 0.3)"} !important;
                }
            `;
            document.head.appendChild(style);

            return () => {
                const el = document.getElementById(MERGE_STYLE_ID);
                if (el) el.remove();
            };
        }, [resolvedTheme]);

        useEffect(() => {
            if (!containerRef.current) return;

            // Shared editor extensions for both sides
            const isDark = resolvedTheme === "dark";
            const sharedExtensions = [
                lineNumbers(),
                markdown({ base: markdownLanguage, codeLanguages: languages }),
                syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
                EditorView.lineWrapping,
                EditorState.readOnly.of(true),
                ...(isDark ? [oneDark] : []),
                EditorView.theme({
                    "&": {
                        fontSize: "13px",
                        height: "100%",
                    },
                    ".cm-scroller": {
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                    },
                    ".cm-content": {
                        padding: "0 12px",
                    },
                    ".cm-gutters": {
                        border: "none",
                        backgroundColor: "transparent",
                    },
                }),
            ];

            const mergeView = new MergeView({
                a: {
                    doc: originalContent,
                    extensions: sharedExtensions,
                },
                b: {
                    doc: draftContent,
                    extensions: sharedExtensions,
                },
                parent: containerRef.current,
                // Highlight differences between the two sides
                highlightChanges: true,
                // Collapse unchanged sections to focus on changes
                gutter: true,
            });

            mergeViewRef.current = mergeView;

            return () => {
                mergeView.destroy();
            };
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [resolvedTheme, originalContent]); // Re-create if theme or completely different original content loads

        // Listen for external draftContent changes and sync the merge view
        useEffect(() => {
            const mergeView = mergeViewRef.current;
            if (!mergeView) return;

            const editorB = mergeView.b;
            const currentDoc = editorB.state.doc.toString();

            if (currentDoc !== draftContent) {
                editorB.dispatch({
                    changes: { from: 0, to: currentDoc.length, insert: draftContent }
                });
            }
        }, [draftContent]);

        return (
            <div className="h-full flex flex-col rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900">
                {/* Diff header labels */}
                <div className="flex shrink-0 border-b border-slate-200 dark:border-slate-700">
                    <div className="flex-1 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-rose-50/50 dark:bg-rose-500/5 border-r border-slate-200 dark:border-slate-700">
                        Original Documentation
                    </div>
                    <div className="flex-1 px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 bg-emerald-50/50 dark:bg-emerald-500/5">
                        AI Suggested Changes
                    </div>
                </div>

                {/* Merge view container */}
                <div
                    ref={containerRef}
                    className="flex-1 overflow-hidden [&_.cm-mergeView]:h-full [&_.cm-mergeViewEditor]:overflow-auto"
                />
            </div>
        );
    }
);

DiffReviewView.displayName = "DiffReviewView";

export default DiffReviewView;
