"use client";

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { EditorState, StateField, StateEffect, RangeSet, RangeValue } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, Decoration, DecorationSet } from "@codemirror/view";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, defaultHighlightStyle, bracketMatching } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { useTheme } from "next-themes";

interface MarkdownEditorProps {
    content: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
    initialClaims?: { id: string; startLine: number; endLine: number }[];
    activeClaimId?: string | null;
}

export interface MarkdownEditorHandle {
    scrollToLine: (line: number) => void;
    scrollToClaim: (claimId: string) => void;
    revertClaim: (claimId: string, originalText: string) => string | undefined;
}

// ─── CodeMirror StateField for Claim Tracking ─────────────────────────────────

class ClaimMarker extends RangeValue {
    constructor(public id: string) {
        super();
    }
    eq(other: ClaimMarker) { return this.id === other.id; }
}

const addClaimsEffect = StateEffect.define<{ id: string, from: number, to: number }[]>();
const removeClaimEffect = StateEffect.define<string>();

const claimPositionsField = StateField.define<RangeSet<ClaimMarker>>({
    create() {
        return RangeSet.empty;
    },
    update(value, tr) {
        value = value.map(tr.changes);
        for (const effect of tr.effects) {
            if (effect.is(addClaimsEffect)) {
                // To safely add ranges, they must be sorted by `from`
                const sorted = [...effect.value].sort((a, b) => a.from - b.from);
                value = value.update({
                    add: sorted.map(c => new ClaimMarker(c.id).range(c.from, c.to))
                });
            } else if (effect.is(removeClaimEffect)) {
                value = value.update({
                    filter: (from, to, marker) => marker.id !== effect.value
                });
            }
        }
        return value;
    }
});

// ─── CodeMirror Extensions for Claim Highlighting ─────────────────────────────

const setActiveClaimEffect = StateEffect.define<string | null>();

const activeClaimField = StateField.define<string | null>({
    create() {
        return null;
    },
    update(value, tr) {
        for (const effect of tr.effects) {
            if (effect.is(setActiveClaimEffect)) {
                return effect.value;
            }
        }
        return value;
    }
});

const activeClaimHighlighter = EditorView.decorations.compute(
    [claimPositionsField, activeClaimField],
    (state) => {
        const activeProp = state.field(activeClaimField);
        const rangesRef = state.field(claimPositionsField);

        if (!activeProp) return Decoration.none;

        const builder = new RangeSetBuilder<Decoration>();
        const highlightMark = Decoration.mark({ class: "cm-active-claim-highlight" });

        rangesRef.between(0, state.doc.length, (from, to, value) => {
            if (value.id === activeProp) {
                // Must be added in sorted order, which `between` promises.
                builder.add(from, to, highlightMark);
                return false;
            }
        });

        return builder.finish();
    }
);

import { RangeSetBuilder } from "@codemirror/state";

const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
    ({ content, onChange, readOnly = false, initialClaims = [], activeClaimId = null }, ref) => {
        const editorRef = useRef<HTMLDivElement>(null);
        const viewRef = useRef<EditorView | null>(null);
        const { resolvedTheme } = useTheme();
        const skipNextContentSync = useRef(false);

        useImperativeHandle(ref, () => ({
            scrollToLine: (line: number) => {
                const view = viewRef.current;
                if (!view) return;

                const lineCount = view.state.doc.lines;
                const targetLine = Math.min(Math.max(1, line), lineCount);
                const lineInfo = view.state.doc.line(targetLine);

                // Scroll and highlight the target line
                view.dispatch({
                    effects: EditorView.scrollIntoView(lineInfo.from, { y: "start", yMargin: 60 }),
                    selection: { anchor: lineInfo.from, head: lineInfo.to },
                });
            },
            scrollToClaim: (claimId: string) => {
                const view = viewRef.current;
                if (!view) return;

                const field = view.state.field(claimPositionsField, false);
                if (!field) return;

                let claimRangeFrom: number | null = null;
                let claimRangeTo: number | null = null;

                field.between(0, view.state.doc.length, (from: number, to: number, value: ClaimMarker) => {
                    if (value.id === claimId) {
                        claimRangeFrom = from;
                        claimRangeTo = to;
                        return false; // Stop iteration
                    }
                });

                if (claimRangeFrom !== null && claimRangeTo !== null) {
                    view.dispatch({
                        effects: EditorView.scrollIntoView(claimRangeFrom, { y: "start", yMargin: 60 }),
                        selection: { anchor: claimRangeFrom, head: claimRangeTo },
                    });
                }
            },
            revertClaim: (claimId: string, originalText: string) => {
                const view = viewRef.current;
                if (!view) return;

                const field = view.state.field(claimPositionsField, false);
                if (!field) {
                    console.log("revertClaim: claimPositionsField not found on state");
                    return;
                }

                let claimRangeFrom: number | null = null;
                let claimRangeTo: number | null = null;

                console.log(`revertClaim: Searching for claim ${claimId} in RangeSet...`);
                // Iterate through the ranges to find the one matching our claim ID
                const iter = field.iter();
                while (iter.value) {
                    if (iter.value.id === claimId) {
                        claimRangeFrom = iter.from;
                        claimRangeTo = iter.to;
                        console.log(`revertClaim: Found claim ${claimId} at [${iter.from}, ${iter.to}]`);
                        break;
                    }
                    iter.next();
                }

                if (claimRangeFrom !== null && claimRangeTo !== null) {
                    console.log(`revertClaim: Replacing text at [${claimRangeFrom}, ${claimRangeTo}]`);
                    const textToInsert = originalText.replace(/\\n/g, "\n");
                    skipNextContentSync.current = true; // Prevent useEffect from reverting this
                    view.dispatch({
                        changes: { from: claimRangeFrom, to: claimRangeTo, insert: textToInsert },
                        effects: removeClaimEffect.of(claimId),
                    });

                    const newDoc = view.state.doc.toString();
                    // Inform parent of new text so they don't fire an old prop down
                    onChange(newDoc);
                    return newDoc;
                } else {
                    console.log(`revertClaim: Could NOT find claim ${claimId} in RangeSet. Available markers:`);
                    const iterDebug = field.iter();
                    while (iterDebug.value) {
                        console.log(`Iterated: ${iterDebug.value.id} at [${iterDebug.from}, ${iterDebug.to}]`);
                        iterDebug.next();
                    }
                }
                return undefined;
            }
        }));

        useEffect(() => {
            if (!editorRef.current) return;

            // Build extensions for the editor
            const isDark = resolvedTheme === "dark";
            const extensions = [
                lineNumbers(),
                highlightActiveLine(),
                highlightActiveLineGutter(),
                history(),
                bracketMatching(),
                markdown({ base: markdownLanguage, codeLanguages: languages }),
                syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
                keymap.of([...defaultKeymap, ...historyKeymap]),
                EditorView.lineWrapping,
                // Light/dark theme
                ...(isDark ? [oneDark] : []),
                // Custom styling for the editor
                EditorView.theme({
                    "&": {
                        fontSize: "14px",
                        height: "100%",
                    },
                    ".cm-scroller": {
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        padding: "8px 0",
                    },
                    ".cm-content": {
                        padding: "0 16px",
                    },
                    ".cm-gutters": {
                        border: "none",
                        backgroundColor: "transparent",
                    },
                    "@keyframes fadeOutHighlight": {
                        "0%": { backgroundColor: isDark ? "rgba(250, 204, 21, 0.4)" : "rgba(250, 204, 21, 0.6)" },
                        "70%": { backgroundColor: isDark ? "rgba(250, 204, 21, 0.2)" : "rgba(250, 204, 21, 0.3)" },
                        "100%": { backgroundColor: "transparent" }
                    },
                    ".cm-active-claim-highlight": {
                        borderRadius: "2px",
                        animation: "fadeOutHighlight 3s ease-in-out forwards",
                    }
                }),
                // Read-only mode
                ...(readOnly ? [EditorState.readOnly.of(true)] : []),
                claimPositionsField,
                activeClaimField,
                activeClaimHighlighter,
                // Dispatch handler for content changes
                EditorView.updateListener.of((update) => {
                    if (update.docChanged) {
                        onChange(update.state.doc.toString());
                    }
                }),
            ];

            const state = EditorState.create({
                doc: content,
                extensions,
            });

            const view = new EditorView({
                state,
                parent: editorRef.current,
            });

            // Initialize claims as soon as the view is created
            if (initialClaims && initialClaims.length > 0) {
                const mappedClaims = initialClaims.map(c => {
                    const maxLine = view.state.doc.lines;
                    const startLine = Math.min(Math.max(1, c.startLine), maxLine);
                    const endLine = Math.min(Math.max(1, c.endLine), maxLine);

                    const from = view.state.doc.line(startLine).from;
                    const to = view.state.doc.line(endLine).to;
                    return { id: c.id, from, to };
                });
                view.dispatch({ effects: addClaimsEffect.of(mappedClaims) });
            }

            viewRef.current = view;

            return () => {
                view.destroy();
            };
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [resolvedTheme]); // Only re-instantiate on theme change

        // Sync external `content` changes into the editor if they differ from the current document
        useEffect(() => {
            const view = viewRef.current;
            if (!view) return;

            if (skipNextContentSync.current) {
                skipNextContentSync.current = false;
                return;
            }

            const currentDoc = view.state.doc.toString();
            if (content !== currentDoc) {
                view.dispatch({
                    changes: { from: 0, to: currentDoc.length, insert: content }
                });
            }
        }, [content]);

        // Watch for activeClaimId changes and sync to CodeMirror
        useEffect(() => {
            const view = viewRef.current;
            if (!view) return;

            view.dispatch({
                effects: setActiveClaimEffect.of(activeClaimId)
            });
        }, [activeClaimId]);

        return (
            <div
                ref={editorRef}
                className="h-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
        );
    }
);

MarkdownEditor.displayName = "MarkdownEditor";

export default MarkdownEditor;
