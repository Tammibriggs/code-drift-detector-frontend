"use client";

import React, { useRef, useEffect, useImperativeHandle, forwardRef } from "react";
import { EditorState, StateField, StateEffect, RangeSet, RangeValue, RangeSetBuilder } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, Decoration, DecorationSet, gutterLineClass, GutterMarker, hoverTooltip, Tooltip, WidgetType } from "@codemirror/view";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, defaultHighlightStyle, bracketMatching } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
import { useTheme } from "next-themes";
import { diffWords } from "diff";

import { TraceabilityLinkData } from "@/types/traceability";

interface MarkdownEditorProps {
    content: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
    initialClaims?: ClaimData[];
    activeClaimId?: string | null;
    traceabilityLinks?: TraceabilityLinkData[];
}

export interface ClaimData {
    id: string;
    statement: string;
    confidence: "high" | "medium" | "low";
    startLine: number;
    endLine: number;
    suggestedText: string;
    originalText: string;
    status: "pending" | "accepted" | "rejected";
    evidence: any;
}


export interface MarkdownEditorHandle {
    scrollToLine: (line: number) => void;
    scrollToClaim: (claimId: string) => void;
    revertClaim: (claimId: string, originalText: string) => string | undefined;
}

// ─── CodeMirror Gutter Markers ────────────────────────────────────────────────

class TraceabilityGutterMarker extends GutterMarker {
    constructor(public className: string) {
        super();
    }
    eq(other: TraceabilityGutterMarker) { return this.className === other.className; }
    // gutterLineClass uses elementClass to add a class to the gutter wrapper element
    override elementClass = "";
}

// Create instances with elementClass set so gutterLineClass applies the CSS class
const activeGutterMarker = new TraceabilityGutterMarker("cm-gutter-active");
activeGutterMarker.elementClass = "cm-gutter-active";
const staleGutterMarker = new TraceabilityGutterMarker("cm-gutter-stale");
staleGutterMarker.elementClass = "cm-gutter-stale";

// ─── CodeMirror StateField for Claim Tracking ─────────────────────────────────

class ClaimMarker extends RangeValue {
    constructor(public claim: ClaimData) {
        super();
    }
    eq(other: ClaimMarker) { return this.claim.id === other.claim.id; }
}

const addClaimsEffect = StateEffect.define<{ claim: ClaimData, from: number, to: number }[]>();
const removeClaimEffect = StateEffect.define<string>();
const updateClaimsEffect = StateEffect.define<{ claim: ClaimData, from: number, to: number }[]>();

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
                    add: sorted.map(c => new ClaimMarker(c.claim).range(c.from, c.to))
                });
            } else if (effect.is(removeClaimEffect)) {
                value = value.update({
                    filter: (from, to, marker) => marker.claim.id !== effect.value
                });
            } else if (effect.is(updateClaimsEffect)) {
                // Clear existing matches for these claims
                const idsToUpdate = new Set(effect.value.map(v => v.claim.id));
                value = value.update({
                    filter: (from, to, marker) => !idsToUpdate.has(marker.claim.id)
                });
                // Add them back with new values
                const sorted = [...effect.value].sort((a, b) => a.from - b.from);
                value = value.update({
                    add: sorted.map(c => new ClaimMarker(c.claim).range(c.from, c.to))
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

class DiffDeletedWidget extends WidgetType {
    constructor(readonly originalText: string, readonly suggestedText: string, readonly isActive: boolean, readonly isMultiLine: boolean) {
        super();
    }

    eq(other: DiffDeletedWidget) {
        return this.originalText === other.originalText && this.suggestedText === other.suggestedText && this.isActive === other.isActive && this.isMultiLine === other.isMultiLine;
    }

    toDOM() {
        const span = document.createElement("span");
        span.className = `cm-diff-deleted ${this.isActive ? "cm-active-claim-highlight" : ""} ${this.isMultiLine ? "cm-diff-deleted-block" : ""}`;

        const orig = this.originalText.replace(/\\n/g, "\n");
        const sugg = this.suggestedText.replace(/\\n/g, "\n");
        const differences = diffWords(orig, sugg);

        for (const part of differences) {
            if (part.added) continue;

            const partSpan = document.createElement("span");
            partSpan.textContent = part.value;
            if (part.removed) {
                partSpan.className = "cm-diff-word-deleted";
            } else {
                partSpan.className = "cm-diff-word-unchanged";
            }
            span.appendChild(partSpan);
        }

        return span;
    }

    ignoreEvent() { return true; }
}

const activeClaimHighlighter = EditorView.decorations.compute(
    [claimPositionsField, activeClaimField],
    (state) => {
        const activeProp = state.field(activeClaimField);
        const rangesRef = state.field(claimPositionsField);

        const builder = new RangeSetBuilder<Decoration>();
        const highlightAddedMark = Decoration.mark({ class: "cm-diff-added" });
        const activeHighlightAddedMark = Decoration.mark({ class: "cm-diff-added cm-active-claim-highlight" });

        rangesRef.between(0, state.doc.length, (from, to, value) => {
            if (value.claim.status === "pending") {
                // Determine if this claim is active
                const isActive = value.claim.id === activeProp;

                // Add the widget for original text just before the added text start
                if (value.claim.originalText) {
                    const originalTextArr = value.claim.originalText.replace(/\\n/g, "\n").split("\n");
                    const isMultiLine = originalTextArr.length > 1;

                    const widget = Decoration.widget({
                        widget: new DiffDeletedWidget(value.claim.originalText, value.claim.suggestedText, isActive, isMultiLine),
                        side: -1
                    });

                    builder.add(from, from, widget);
                }

                // Add the highlight for the new text
                const orig = value.claim.originalText.replace(/\\n/g, "\n");
                const actualDocText = state.doc.sliceString(from, to);
                const differences = diffWords(orig, actualDocText);

                let currentOffset = from;
                for (const part of differences) {
                    if (part.removed) continue;

                    if (part.value.length > 0) {
                        if (part.added) {
                            builder.add(currentOffset, currentOffset + part.value.length, Decoration.mark({ class: `cm-diff-added cm-diff-word-added ${isActive ? "cm-active-claim-highlight" : ""}` }));
                        } else {
                            builder.add(currentOffset, currentOffset + part.value.length, Decoration.mark({ class: `cm-diff-added ${isActive ? "cm-active-claim-highlight" : ""}` }));
                        }
                    }
                    currentOffset += part.value.length;
                }
            }
        });

        return builder.finish();
    }
);

// ─── CodeMirror Extensions for Traceability Links ─────────────────────────────

const setTraceabilityLinksEffect = StateEffect.define<TraceabilityLinkData[]>();

const traceabilityLinksField = StateField.define<TraceabilityLinkData[]>({
    create() {
        return [];
    },
    update(value, tr) {
        for (const effect of tr.effects) {
            if (effect.is(setTraceabilityLinksEffect)) {
                return effect.value;
            }
        }
        return value;
    }
});

const traceabilityHighlighter = EditorView.decorations.compute(
    [traceabilityLinksField],
    (state) => {
        const links = state.field(traceabilityLinksField);
        if (!links || links.length === 0) return Decoration.none;

        const builder = new RangeSetBuilder<Decoration>();
        const docText = state.doc.toString();

        // Create a flat list of all matches to sort them
        const matches: { from: number; to: number; isStale: boolean }[] = [];

        links.forEach(link => {
            let currentIndex = 0;
            while (currentIndex < docText.length) {
                const index = docText.indexOf(link.rawText, currentIndex);
                if (index === -1) break;

                matches.push({
                    from: index,
                    to: index + link.rawText.length,
                    isStale: link.isStale
                });

                currentIndex = index + link.rawText.length;
            }
        });

        // Sort matches by start position (required by RangeSetBuilder)
        matches.sort((a, b) => a.from - b.from);

        // Filter out overlapping matches (CodeMirror builder throws if ranges overlap improperly)
        let lastTo = -1;
        matches.forEach(match => {
            if (match.from >= lastTo) {
                const mark = Decoration.mark({
                    class: match.isStale ? "cm-traceability-stale" : "cm-traceability-active"
                });
                builder.add(match.from, match.to, mark);
                lastTo = match.to;
            }
        });

        return builder.finish();
    }
);

const traceabilityGutterMarkers = gutterLineClass.compute(
    [traceabilityLinksField],
    (state) => {
        const links = state.field(traceabilityLinksField);
        if (!links || links.length === 0) return RangeSet.empty;

        const builder = new RangeSetBuilder<GutterMarker>();
        const docText = state.doc.toString();

        // Track lines that have links to avoid duplicate classes
        const staleLines = new Set<number>();
        const activeLines = new Set<number>();

        links.forEach(link => {
            let currentIndex = 0;
            while (currentIndex < docText.length) {
                const index = docText.indexOf(link.rawText, currentIndex);
                if (index === -1) break;

                const lineInfo = state.doc.lineAt(index);
                if (link.isStale) {
                    staleLines.add(lineInfo.number);
                } else {
                    activeLines.add(lineInfo.number);
                }

                currentIndex = index + link.rawText.length;
            }
        });

        // Add line classes (must be sorted by line start)
        for (let i = 1; i <= state.doc.lines; i++) {
            const line = state.doc.line(i);
            if (staleLines.has(i)) {
                builder.add(line.from, line.from, staleGutterMarker);
            } else if (activeLines.has(i)) {
                builder.add(line.from, line.from, activeGutterMarker);
            }
        }

        return builder.finish();
    }
);

// ─── CodeMirror Hover Tooltip for Traceability Links ──────────────────────────

const traceabilityHoverTooltip = hoverTooltip((view, pos) => {
    const links = view.state.field(traceabilityLinksField, false);
    if (!links || links.length === 0) return null;

    const docText = view.state.doc.toString();

    // Check if the hovered position falls within a traceability link match
    for (const link of links) {
        let currentIndex = 0;
        while (currentIndex < docText.length) {
            const index = docText.indexOf(link.rawText, currentIndex);
            if (index === -1) break;

            const from = index;
            const to = index + link.rawText.length;

            if (pos >= from && pos <= to) {
                // Found a matching link at this position — render a tooltip
                return {
                    pos: from,
                    end: to,
                    above: true,
                    create() {
                        const dom = document.createElement("div");
                        dom.className = "cm-traceability-tooltip";

                        // Header row: icon + status label
                        const header = document.createElement("div");
                        header.className = "cm-traceability-tooltip-header";
                        header.innerHTML = link.isStale
                            ? `<span class="cm-traceability-tooltip-icon stale">⚠</span><span class="cm-traceability-tooltip-label">Stale Reference</span>`
                            : `<span class="cm-traceability-tooltip-icon active">🔗</span><span class="cm-traceability-tooltip-label">Active Traceability Link</span>`;
                        dom.appendChild(header);

                        // Entity info
                        if (link.resolvedEntityName) {
                            const entity = document.createElement("div");
                            entity.className = "cm-traceability-tooltip-entity";
                            entity.textContent = `Entity: ${link.resolvedEntityName}${link.resolvedEntityType ? ` (${link.resolvedEntityType})` : ""}`;
                            dom.appendChild(entity);
                        }

                        // Creation method
                        const method = document.createElement("div");
                        method.className = "cm-traceability-tooltip-method";
                        method.textContent = link.creationMethod === "manual" ? "👤 Manually Added" : "🔗 Auto-Extracted";
                        dom.appendChild(method);

                        return { dom };
                    }
                };
            }

            currentIndex = index + link.rawText.length;
        }
    }

    return null;
});

const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
    ({ content, onChange, readOnly = false, initialClaims = [], activeClaimId = null, traceabilityLinks = [] }, ref) => {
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
                    if (value.claim.id === claimId) {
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
                    if (iter.value.claim.id === claimId) {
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
                        console.log(`Iterated: ${iterDebug.value.claim.id} at [${iterDebug.from}, ${iterDebug.to}]`);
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
                    // -- ANIMATIONS --
                    "@keyframes claimFlash-dark": {
                        "0%": { backgroundColor: "rgba(250, 204, 21, 0.4)" },
                        "100%": { backgroundColor: "transparent" }
                    },
                    "@keyframes claimFlash-light": {
                        "0%": { backgroundColor: "rgba(250, 204, 21, 0.3)" },
                        "100%": { backgroundColor: "transparent" }
                    },
                    ".cm-active-claim-highlight": {
                        animation: isDark ? "claimFlash-dark 3s ease-out" : "claimFlash-light 3s ease-out",
                        position: "relative",
                        zIndex: "1"
                    },

                    // -- DIFF SYSTEM (ADDED/SUGGESTED) --
                    ".cm-diff-added": {
                        backgroundColor: isDark ? "hsla(142, 70%, 20%, 0.4)" : "hsl(142, 70%, 94%)",
                        color: isDark ? "hsl(142, 70%, 80%)" : "hsl(142, 70%, 20%)",
                        borderRadius: "2px",
                        fontWeight: "500",
                        borderLeft: isDark ? "2px solid hsla(142, 70%, 40%, 0.5)" : "2px solid hsla(142, 70%, 60%, 0.4)",
                        marginLeft: "-2px", // Pull it back slightly to align with the gutter
                        paddingLeft: "4px"
                    },
                    ".cm-diff-word-added": {
                        backgroundColor: isDark ? "hsla(142, 70%, 35%, 0.6)" : "hsl(142, 70%, 82%)",
                        borderRadius: "2px"
                    },

                    // -- DIFF SYSTEM (DELETED/ORIGINAL) --
                    ".cm-diff-deleted": {
                        backgroundColor: isDark ? "hsla(0, 70%, 15%, 0.3)" : "hsl(0, 70%, 97%)",
                        color: isDark ? "hsl(0, 70%, 70%)" : "hsl(0, 70%, 40%)",
                        padding: "0 4px",
                        marginRight: "4px",
                        borderRadius: "2px",
                        display: "inline",
                        userSelect: "none",
                        textDecoration: "none",
                        textDecorationThickness: "1.5px"
                    },
                    ".cm-diff-deleted-block": {
                        display: "block",
                        marginRight: "0",
                        marginBottom: "4px",
                        padding: "6px 8px",
                        whiteSpace: "pre-wrap",
                        borderLeft: isDark ? "2px solid hsla(0, 70%, 40%, 0.5)" : "2px solid hsla(0, 70%, 60%, 0.3)"
                    },
                    ".cm-diff-word-deleted": {
                        backgroundColor: isDark ? "hsla(0, 70%, 30%, 0.5)" : "hsl(0, 70%, 88%)",
                        borderRadius: "1px"
                    },
                    ".cm-diff-word-unchanged": {
                        opacity: "0.75"
                    },

                    // -- TRACEABILITY SYSTEM --
                    ".cm-traceability-active": {
                        borderBottom: isDark ? "2px dashed hsl(245, 80%, 70%)" : "2px dashed hsl(245, 80%, 40%)",
                        backgroundColor: isDark ? "hsla(245, 80%, 20%, 0.15)" : "hsla(245, 80%, 90%, 0.2)",
                    },
                    ".cm-traceability-stale": {
                        borderBottom: isDark ? "2px dashed hsl(35, 90%, 60%)" : "2px dashed hsl(35, 90%, 45%)",
                        backgroundColor: isDark ? "hsla(35, 90%, 20%, 0.15)" : "hsla(35, 90%, 90%, 0.2)",
                    },
                    ".cm-gutterElement.cm-gutter-active": {
                        color: isDark ? "hsl(245, 80%, 75%) !important" : "hsl(245, 80%, 45%) !important",
                        fontWeight: "bold",
                    },
                    ".cm-gutterElement.cm-gutter-stale": {
                        color: isDark ? "hsl(35, 90%, 65%) !important" : "hsl(35, 90%, 50%) !important",
                        fontWeight: "bold",
                    },
                    // Traceability hover tooltip styles
                    ".cm-traceability-tooltip": {
                        padding: "10px 14px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        lineHeight: "1.5",
                        backgroundColor: isDark ? "#1e293b" : "#ffffff",
                        color: isDark ? "#e2e8f0" : "#334155",
                        border: isDark ? "1px solid #334155" : "1px solid #e2e8f0",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                        maxWidth: "300px",
                    },
                    ".cm-traceability-tooltip-header": {
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        marginBottom: "6px",
                        fontWeight: "600",
                        fontSize: "13px",
                    },
                    ".cm-traceability-tooltip-icon.active": {
                        fontSize: "14px",
                    },
                    ".cm-traceability-tooltip-icon.stale": {
                        fontSize: "14px",
                        color: "#f59e0b",
                    },
                    ".cm-traceability-tooltip-entity": {
                        fontSize: "11px",
                        opacity: "0.8",
                        marginBottom: "6px",
                        fontFamily: "monospace",
                    },
                    ".cm-traceability-tooltip-method": {
                        fontSize: "10px",
                        textTransform: "uppercase",
                        letterSpacing: "0.05em",
                        opacity: "0.6",
                        paddingTop: "6px",
                        borderTop: isDark ? "1px solid #334155" : "1px solid #e2e8f0",
                    },
                }),
                // Read-only mode
                ...(readOnly ? [EditorState.readOnly.of(true)] : []),
                claimPositionsField,
                activeClaimField,
                activeClaimHighlighter,
                traceabilityLinksField,
                traceabilityHighlighter,
                traceabilityGutterMarkers,
                traceabilityHoverTooltip,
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

                    // A safe way to get lines if things are out of sync
                    let from = 0;
                    let to = 0;
                    try {
                        from = view.state.doc.line(startLine).from;
                        to = view.state.doc.line(endLine).to;
                    } catch (e) {
                        console.error("Could not range claim", c, e)
                    }

                    return { claim: c, from, to };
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

        // Watch for initialClaims changes (e.g. status changes from pending to accepted) and sync to CodeMirror
        useEffect(() => {
            const view = viewRef.current;
            if (!view || !initialClaims) return;

            const mappedClaims = initialClaims.map(c => {
                const maxLine = view.state.doc.lines;
                const startLine = Math.min(Math.max(1, c.startLine), maxLine);
                const endLine = Math.min(Math.max(1, c.endLine), maxLine);

                let from = 0;
                let to = 0;
                try {
                    from = view.state.doc.line(startLine).from;
                    to = view.state.doc.line(endLine).to;
                } catch (e) { }

                return { claim: c, from, to };
            });

            view.dispatch({ effects: updateClaimsEffect.of(mappedClaims) });
        }, [initialClaims]);

        // Watch for activeClaimId changes and sync to CodeMirror
        useEffect(() => {
            const view = viewRef.current;
            if (!view) return;

            view.dispatch({
                effects: setActiveClaimEffect.of(activeClaimId)
            });
        }, [activeClaimId]);

        // Watch for traceabilityLinks changes
        useEffect(() => {
            const view = viewRef.current;
            if (!view) return;

            view.dispatch({
                effects: setTraceabilityLinksEffect.of(traceabilityLinks)
            });
        }, [traceabilityLinks]);

        return (
            <div
                ref={editorRef}
                className="h-full w-full overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
        );
    }
);

MarkdownEditor.displayName = "MarkdownEditor";

export default MarkdownEditor;
