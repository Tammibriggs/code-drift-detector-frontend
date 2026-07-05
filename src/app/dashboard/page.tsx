"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
    Folder,
    FolderOpen,
    FileText,
    ChevronRight,
    ChevronDown,
    Search,
    Loader2,
    Check,
    FileCode,
    Link2,
    RefreshCw,
    ExternalLink
} from "lucide-react";
import { EditorState, StateField, StateEffect } from "@codemirror/state";
import { EditorView, basicSetup } from "codemirror";
import { markdown } from "@codemirror/lang-markdown";
import { Decoration } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t, styleTags } from "@lezer/highlight";
import { languages } from "@codemirror/language-data";
import FrontMatterWidget from "@/components/dashboard/FrontMatterWidget";
import * as yaml from "js-yaml";

// CodeMirror Extensions for highlight decorations
const setHighlights = StateEffect.define<{ start: number; end: number; id: string; isStale: boolean }[]>();

const highlightField = StateField.define({
    create() {
        return Decoration.none;
    },
    update(underlines, tr) {
        underlines = underlines.map(tr.changes);
        for (let e of tr.effects) {
            if (e.is(setHighlights)) {
                if (!e.value || !Array.isArray(e.value)) continue;

                const decoArray = e.value.map(ref => {
                    // Only resolved refs ever reach here (filtered below),
                    // so every chip gets the same enclosing cyan styling —
                    // matching the inline-code look instead of an underline.
                    return Decoration.mark({
                        class: "doc-ref-highlight bg-cyan-100/70 dark:bg-cyan-500/15 text-cyan-900 dark:text-cyan-300 rounded-[4px] px-[3px] py-[1px] -mx-[1px] cursor-pointer transition-colors hover:bg-cyan-200/80 dark:hover:bg-cyan-500/25",
                        attributes: { "data-ref-id": ref.id }
                    }).range(ref.start, ref.end);
                });
                decoArray.sort((a, b) => a.from - b.from);
                return Decoration.set(decoArray);
            }
        }
        return underlines;
    },
    provide: f => EditorView.decorations.from(f)
});
// FIX: Corrected the Lezer tag taxonomy mappings for CodeMirror 6 Markdown syntax
const vibrantHighlightStyle = HighlightStyle.define([
    { tag: t.link, color: "#2563eb", fontWeight: "600", textDecoration: "underline" },
    { tag: t.url, color: "#64748b" },
    { tag: t.heading1, color: "inherit", fontWeight: "700", fontSize: "1.3em" },
    { tag: t.heading2, color: "inherit", fontWeight: "600", fontSize: "1.1em" },
    { tag: t.emphasis, fontStyle: "italic" },
    { tag: t.strong, fontWeight: "700" },

    // FIX: This captures the inline markdown backtick tokens safely
    {
        tag: t.literal,
        // color: "rgb(71, 85, 105)", // Slate-600
        backgroundColor: "rgba(148, 163, 184, 0.12)", // Lighter transparent gray
        padding: "2px 5px",
        borderRadius: "4px",
        fontFamily: "var(--font-mono), monospace",
        fontSize: "0.9em",
    },

    // Token Styles for Supported/Tagged Multi-line Code Blocks
    { tag: t.keyword, color: "#4f46e5", fontWeight: "600" },
    { tag: t.string, color: "#0d9488" },
    { tag: t.number, color: "#ea580c" },
    { tag: t.comment, color: "#94a3b8", fontStyle: "italic" },
    { tag: t.function(t.variableName), color: "#2563eb" },
    { tag: t.className, color: "#df2077" },
]);

interface TreeNode {
    name: string;
    path: string;
    isFolder: boolean;
    pageId?: string;
    children: TreeNode[];
}

export default function DashboardOverview() {
    // Project and State Management
    const [project, setProject] = useState<any>(null);
    const [scanStatus, setScanStatus] = useState<any>({ status: "idle", progress: 0, phase: null, error: null });
    const [pages, setPages] = useState<any[]>([]);
    const [treeData, setTreeData] = useState<TreeNode[]>([]);
    const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isTreeDropdownOpen, setIsTreeDropdownOpen] = useState(false);

    // Active Doc Page details
    const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
    const [pageDetail, setPageDetail] = useState<any>(null);
    const [references, setReferences] = useState<any[]>([]);
    const [activeRef, setActiveRef] = useState<any>(null);

    // UI Loaders
    const [loadingProject, setLoadingProject] = useState(true);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [isTriggeringScan, setIsTriggeringScan] = useState(false);
    const treeRef = useRef<HTMLDivElement>(null);

    // CodeMirror Element references
    // Using a state-backed callback ref instead of a plain useRef so that
    // the editor effect re-fires whenever the container DOM node mounts /
    // unmounts (e.g. when the scan-running overlay gives way to the main layout).
    const [editorEl, setEditorEl] = useState<HTMLDivElement | null>(null);
    const editorCallback = useCallback((node: HTMLDivElement | null) => setEditorEl(node), []);
    const viewRef = useRef<EditorView | null>(null);

    // Keep a stable reference to the latest `references` for the editor's click
    // handler, so the editor doesn't need to be rebuilt every time references change
    const referencesRef = useRef(references);
    useEffect(() => {
        referencesRef.current = references;
    }, [references]);

    // 1a. Read page selection from the URL on mount so a refresh restores the
    //     same document the user had open.
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const pageId = params.get("page");
        if (pageId) setSelectedPageId(pageId);
    }, []);

    // 1b. Keep the URL in sync whenever the selected page changes.
    useEffect(() => {
        if (!selectedPageId) return;
        const params = new URLSearchParams(window.location.search);
        params.set("page", selectedPageId);
        window.history.replaceState(null, "", `?${params.toString()}`);
    }, [selectedPageId]);

    // 1c. Fetch project on mount
    useEffect(() => {
        const fetchProject = async () => {
            try {
                const res = await fetch("/api/project");
                if (res.ok) {
                    const data = await res.json();
                    setProject(data);
                    setScanStatus(data.initialScanStatus || { status: "idle", progress: 0 });
                }
            } catch (err) {
                console.error("Failed to fetch project details:", err);
            } finally {
                setLoadingProject(false);
            }
        };
        fetchProject();
    }, []);

    // 2. Poll Scan Status if active
    useEffect(() => {
        if (!project) return;
        const isActive = ["pending", "running", "in_progress"].includes(scanStatus?.status);
        if (!isActive) return;

        const interval = setInterval(async () => {
            try {
                const res = await fetch("/api/project/scan-status");
                if (res.ok) {
                    const data = await res.json();
                    setScanStatus(data);
                    // If it just finished, reload pages
                    // Backend sets status "complete" (not "completed") — keep both spellings for safety
                    if (["complete", "success", "done", "idle"].includes(data.status)) {
                        fetchPages(project._id);
                    }
                }
            } catch (err) {
                console.error("Error polling scan status:", err);
            }
        }, 3000);

        return () => clearInterval(interval);
    }, [project, scanStatus?.status]);

    // 3. Fetch all pages when project is ready
    const fetchPages = async (projectId: string) => {
        try {
            const res = await fetch(`/api/doc-pages?projectId=${projectId}`);
            if (res.ok) {
                const data = await res.json();
                setPages(data);
                if (data.length > 0 && !selectedPageId) {
                    // Auto-select first page
                    setSelectedPageId(data[0]._id);
                }
            }
        } catch (err) {
            console.error("Failed to fetch doc pages:", err);
        }
    };

    useEffect(() => {
        if (project?._id) {
            fetchPages(project._id);
        }
    }, [project?._id]);

    // 4. Construct Hierarchy Tree Data
    useEffect(() => {
        if (pages.length === 0) return;

        const filtered = pages.filter(p =>
            p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.path.toLowerCase().includes(searchQuery.toLowerCase())
        );

        const root: TreeNode = { name: "root", path: "", isFolder: true, children: [] };

        filtered.forEach(page => {
            const parts = page.path.split("/");
            let current = root;

            parts.forEach((part, index) => {
                const isLast = index === parts.length - 1;
                const currentPath = parts.slice(0, index + 1).join("/");

                let nextNode = current.children.find(c => c.name === part);
                if (!nextNode) {
                    nextNode = {
                        name: part,
                        path: currentPath,
                        isFolder: !isLast,
                        pageId: isLast ? page._id : undefined,
                        children: []
                    };
                    current.children.push(nextNode);
                }
                current = nextNode;
            });
        });

        const sortTree = (node: TreeNode) => {
            node.children.sort((a, b) => {
                if (a.isFolder && !b.isFolder) return -1;
                if (!a.isFolder && b.isFolder) return 1;
                return a.name.localeCompare(b.name);
            });
            node.children.forEach(sortTree);
        };
        sortTree(root);
        setTreeData(root.children);
    }, [pages, searchQuery]);

    // Close tree dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (treeRef.current && !treeRef.current.contains(e.target as Node)) {
                setIsTreeDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 5. Fetch Page Detail when selection changes
    useEffect(() => {
        if (!selectedPageId) return;

        const fetchPageDetail = async () => {
            setLoadingDetail(true);
            try {
                const res = await fetch(`/api/doc-pages/${selectedPageId}`);
                if (res.ok) {
                    const data = await res.json();
                    setPageDetail(data.page);
                    setReferences(data.references);
                    setActiveRef(null);
                }
            } catch (err) {
                console.error("Failed to load page detail:", err);
            } finally {
                setLoadingDetail(false);
            }
        };
        fetchPageDetail();
    }, [selectedPageId]);

    // 6. CodeMirror Setup — rebuilt when either the document text or the
    // container DOM node changes. editorEl is state-backed so mounting the
    // div after a scan completes correctly re-triggers this effect.
    useEffect(() => {
        if (!editorEl || !pageDetail?.textContent) return;

        const clickHandler = EditorView.domEventHandlers({
            click(event) {
                const target = event.target as HTMLElement;
                // Walk up the DOM from the clicked element to find the nearest
                // decorated span — necessary because CodeMirror may nest syntax
                // highlight spans inside the doc-ref-highlight decoration, making
                // the direct target a child rather than the marked span itself.
                const highlighted = target.closest("[data-ref-id]") as HTMLElement | null;
                if (highlighted) {
                    const refId = highlighted.getAttribute("data-ref-id");
                    if (refId) {
                        const found = referencesRef.current.find(r => String(r._id) === refId);
                        if (found) {
                            setActiveRef(found);
                            return true;
                        }
                    }
                }
                return false;
            }
        });

        const fm = parseFrontMatter(pageDetail.textContent);
        const frontMatterExt = fm
            ? EditorView.decorations.of(
                Decoration.set([
                    Decoration.replace({ widget: new FrontMatterWidget(fm.data), block: true }).range(0, fm.end)
                ])
            )
            : [];

        // height: "auto" + overflow: "visible" so the document grows to its
        // natural height instead of clipping to a fixed box with its own
        // internal scrollbar — the page itself scrolls.
        const state = EditorState.create({
            doc: pageDetail.textContent,
            extensions: [
                basicSetup,
                // FIX: Extend the markdown parser to retag InlineCode
                markdown({
                    codeLanguages: languages,
                    extensions: [{
                        props: [
                            styleTags({
                                InlineCode: t.literal
                            })
                        ]
                    }]
                }),
                // NEW: Pass language descriptions to enable nested syntax highlighting
                EditorState.readOnly.of(true),
                EditorView.lineWrapping,
                highlightField,
                frontMatterExt,
                clickHandler,
                syntaxHighlighting(vibrantHighlightStyle),
                EditorView.theme({
                    "&": {
                        height: "auto",
                        fontSize: "14px",
                        fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
                        color: "inherit"
                    },

                    "& .cm-gutters": {
                        backgroundColor: "rgba(148, 163, 184, 0.08)", // Light slate tint
                        color: "#94a3b8",                            // Dimmer gray for the actual numbers
                        borderRight: "1px solid rgba(148, 163, 184, 0.2)", // Subtle vertical separator line
                    },

                    "& .cm-content": {
                        padding: "14px 4px",
                        lineHeight: "1.8",
                    },

                    // Base structural block container layout for ALL multi-line code blocks
                    "& .cm-codeBlock": {
                        backgroundColor: "rgba(15, 23, 42, 0.03)",
                        fontFamily: "var(--font-mono), monospace",
                        display: "block",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        fontSize: "0.9em",
                    },

                    // FIX: Strips inline `t.literal` styles if they try to show up inside a code block structure
                    "& .cm-codeBlock .cm-literal": {
                        color: "inherit !important",
                        backgroundColor: "transparent !important",
                        padding: "0 !important",
                        borderRadius: "0 !important"
                    },

                    // Strips out colorations for entirely untagged language fallback frames
                    "& .cm-codeBlock:not([class*='lang-'])": {
                        color: "inherit !important",
                        fontStyle: "normal",
                        fontWeight: "normal"
                    },

                    ".cm-scroller": { overflow: "visible" },
                    "&.cm-focused": { outline: "none" }
                })
            ]
        });

        const view = new EditorView({
            state,
            parent: editorEl
        });

        viewRef.current = view;

        return () => {
            view.destroy();
            viewRef.current = null;
        };
    }, [pageDetail?.textContent, editorEl]);

    // 7. Update highlights inside CodeMirror when references change
    useEffect(() => {
        if (!viewRef.current) return;

        const docLength = viewRef.current.state.doc.length;
        const effects = references
            .filter(ref =>
                ref.resolvedEntityIds?.length &&
                typeof ref.charStart === "number" &&
                typeof ref.charEnd === "number" &&
                ref.charEnd > ref.charStart &&
                ref.charEnd <= docLength
            )
            .map(ref => ({
                start: ref.charStart,
                end: ref.charEnd,
                id: ref._id,
                isStale: ref.isStale
            }));
        viewRef.current.dispatch({
            effects: setHighlights.of(effects)
        });
    }, [references, pageDetail?.textContent, editorEl]);

    // Toggle folder expansion
    const toggleFolder = (path: string) => {
        setExpandedFolders(prev => ({
            ...prev,
            [path]: !prev[path]
        }));
    };

    function parseFrontMatter(text: string): { data: Record<string, any>; end: number } | null {
        const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
        if (!match) return null;
        try {
            const data = yaml.load(match[1]) as Record<string, any>;
            return { data: data ?? {}, end: match[0].length };
        } catch {
            return null; // malformed front matter — fall back to showing raw text
        }
    }

    function buildGithubUrl(repository: any, filePath: string, lineStart: number) {
        if (!repository || typeof repository === "string") {
            return "#";
        }
        const fullName = repository.fullName;
        const branch = repository.defaultBranch || "main";
        if (!fullName) return "#";
        return `https://github.com/${fullName}/blob/${branch}/${filePath}#L${lineStart}`;
    }

    // Render Hierarchical Tree Nodes recursively
    const renderTreeNode = (node: TreeNode, depth = 0) => {
        const isOpen = !!expandedFolders[node.path];

        if (node.isFolder) {
            return (
                <div key={node.path} className="w-full">
                    <button
                        onClick={() => toggleFolder(node.path)}
                        style={{ paddingLeft: `${depth * 16 + 8}px` }}
                        className="flex items-center gap-2 w-full py-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-sm transition-colors text-left"
                    >
                        {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        {isOpen ? <FolderOpen className="w-4 h-4 text-amber-500" /> : <Folder className="w-4 h-4 text-amber-500" />}
                        <span className="truncate">{node.name}</span>
                    </button>
                    {isOpen && node.children.map(child => renderTreeNode(child, depth + 1))}
                </div>
            );
        } else {
            const isSelected = selectedPageId === node.pageId;
            return (
                <button
                    key={node.path}
                    onClick={() => {
                        if (node.pageId) {
                            setSelectedPageId(node.pageId);
                            setIsTreeDropdownOpen(false);
                        }
                    }}
                    style={{ paddingLeft: `${depth * 16 + 24}px` }}
                    className={`flex items-center gap-2 w-full py-1.5 rounded-md text-sm transition-colors text-left ${isSelected
                        ? "bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 font-medium"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        }`}
                >
                    <FileText className={`w-4 h-4 ${isSelected ? "text-blue-500" : "text-slate-400"}`} />
                    <span className="truncate">{node.name}</span>
                </button>
            );
        }
    };

    // Trigger full manual scan
    const triggerScan = async () => {
        if (isTriggeringScan) return;
        setIsTriggeringScan(true);
        try {
            const res = await fetch("/api/project/scan-status", { method: "POST" });
            if (res.ok) {
                setScanStatus({ status: "pending", progress: 0, phase: "queued" });
            } else {
                const data = await res.json();
                alert(data.message || "Failed to trigger scan.");
            }
        } catch (err) {
            console.error("Failed to start scan:", err);
            alert("Error triggering scan. Please try again.");
        } finally {
            setIsTriggeringScan(false);
        }
    };

    // UI Loading state
    if (loadingProject) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <p className="text-slate-500 dark:text-slate-400 text-sm animate-pulse">Loading dashboard environment...</p>
            </div>
        );
    }

    const isScanRunning = ["pending", "running", "in_progress"].includes(scanStatus?.status);

    // Shared toolbar — present whether a scan is running or not, so the page
    // selector and run-scan control stay in the same place either way.
    const toolbarEl = (
        <div className="flex items-center justify-between bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 sticky lg:top-0 z-30 top-16">
            <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 dark:text-slate-500">Documentation site</span>

                <div className="relative" ref={treeRef}>
                    <button
                        onClick={() => setIsTreeDropdownOpen(!isTreeDropdownOpen)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700 text-sm transition-colors text-slate-700 dark:text-slate-200"
                    >
                        <FileCode className="w-4 h-4 text-slate-400" />
                        <span className="max-w-[200px] truncate font-mono text-xs">
                            {pageDetail ? pageDetail.path.split("/").pop() : "Select page..."}
                        </span>
                        <ChevronDown className="w-3.5 h-3.5 opacity-50" />
                    </button>

                    {isTreeDropdownOpen && (
                        <div className="absolute top-full left-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-4 space-y-3 max-h-96 overflow-y-auto z-50">
                            <div className="relative">
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search doc pages..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 text-slate-900 dark:text-slate-100"
                                />
                            </div>

                            <div className="space-y-1">
                                {treeData.length > 0 ? (
                                    treeData.map(node => renderTreeNode(node))
                                ) : (
                                    <p className="text-xs text-slate-500 text-center py-4">No doc pages found.</p>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3">
                {isScanRunning ? (
                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        Scanning &middot; {scanStatus.progress}%
                    </span>
                ) : scanStatus?.error ? (
                    <span className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        Scan failed
                    </span>
                ) : (
                    <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Up to date
                    </span>
                )}

                <button
                    onClick={triggerScan}
                    disabled={isTriggeringScan || isScanRunning}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${isTriggeringScan || isScanRunning ? "animate-spin" : ""}`} />
                    {isScanRunning ? "Scanning" : "Run scan"}
                </button>
            </div>
        </div>
    );

    // In-progress scan state: same toolbar, a plain phase trail + progress
    // bar, and quiet skeleton placeholders shaped like the real layout below.
    if (isScanRunning) {
        const steps = [
            { key: "queued", label: "Queued" },
            { key: "entities", label: "Extracting code entities" },
            { key: "references", label: "Extracting doc references" },
            { key: "linkage", label: "Resolving links" },
            { key: 'upserting_references', label: 'Storing Links' }
        ];

        let activeStepIndex = 0;
        if (scanStatus.phase === "indexing_code") activeStepIndex = 1;
        // Backend emits "extracting_docs" during doc page fetching and
        // "extracting_references" during the reference extraction pass — both map to step 2
        if (scanStatus.phase === "extracting_docs" || scanStatus.phase === "extracting_references") activeStepIndex = 2;
        if (scanStatus.phase === "reconciling") activeStepIndex = 3;
        if (scanStatus.phase === "upserting_references") activeStepIndex = 4;

        return (
            <div className="space-y-6 animate-fade-in">
                {toolbarEl}

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                    <div className="flex items-center gap-4 flex-wrap mb-3">
                        {steps.map((step, idx) => {
                            const isCompleted = idx < activeStepIndex;
                            const isActive = idx === activeStepIndex;
                            return (
                                <span
                                    key={step.key}
                                    className={`flex items-center gap-1 text-xs ${isActive
                                        ? "text-blue-600 dark:text-blue-400 font-medium"
                                        : isCompleted
                                            ? "text-slate-600 dark:text-slate-300"
                                            : "text-slate-400 dark:text-slate-500"
                                        }`}
                                >
                                    {isCompleted && <Check className="w-3.5 h-3.5" />}
                                    {step.label}
                                </span>
                            );
                        })}
                    </div>
                    <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-600 transition-all duration-500"
                            style={{ width: `${scanStatus.progress}%` }}
                        />
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                        <div className="h-2.5 w-1/4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse mb-2" />
                        <div className="h-4 w-1/2 bg-slate-100 dark:bg-slate-800 rounded animate-pulse mb-3" />
                        <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-3 w-11/12 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-3 w-2/3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                    </div>
                    <div className="col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
                        <div className="h-3 w-1/2 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-16 w-full bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                        <div className="h-3 w-3/4 bg-slate-100 dark:bg-slate-800 rounded animate-pulse" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {toolbarEl}

            {/* No outer height clamp — the page flows to its natural height and scrolls */}
            <div className="grid grid-cols-12 gap-6 relative z-10 items-start">
                {/* Left: Markdown document, grows to its full content height */}
                <div className="col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs relative">
                    <div className="px-6 py-5">
                        <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">
                            {pageDetail?.path?.split(".").pop()?.toUpperCase() || "Markdown"}
                        </p>
                        <div className="relative">
                            {loadingDetail && (
                                <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 backdrop-blur-xs z-10 rounded-md">
                                    <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
                                </div>
                            )}
                            {/* Use a callback ref so editorEl becomes React state,
                                allowing the editor effect to re-fire when this div
                                mounts after a completed scan. */}
                            <div ref={editorCallback} />
                        </div>
                    </div>
                </div>

                {/* Right: Inspector — sticky under the toolbar, only shows
                    detail once a reference is clicked in the document */}
                <div className="col-span-4 sticky top-[76px] max-h-[calc(100vh-96px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs flex flex-col">
                    <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Inspector</p>
                    </div>

                    <div className="flex-1 flex flex-col">
                        {!activeRef ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 px-6 py-16">
                                <Search className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">No reference selected</p>
                                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-[180px]">
                                    Click a highlighted reference in the document to inspect it.
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-5 px-6 py-5 animate-fade-in">
                                <div className="flex items-center justify-between">
                                    <span
                                        className={`flex items-center gap-1.5 text-xs font-medium ${activeRef.isStale
                                            ? "text-red-600 dark:text-red-400"
                                            : "text-emerald-600 dark:text-emerald-400"
                                            }`}
                                    >
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${activeRef.isStale ? "bg-red-500" : "bg-emerald-500"
                                                }`}
                                        />
                                        {activeRef.isStale ? "Stale" : "Resolved"}
                                    </span>
                                    <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                                        Line {activeRef.lineStart}
                                    </span>
                                </div>

                                <p className="font-mono text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800/50 rounded-md px-3 py-2 break-all">
                                    {activeRef.rawText}
                                </p>

                                {/* {activeRef.drifts?.length > 0 && (
                                    <div className="border-l-2 border-red-300 dark:border-red-800 pl-3 space-y-1.5">
                                        {activeRef.drifts.map((d: any, idx: number) => (
                                            <p key={idx} className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                                {d.detail}
                                            </p>
                                        ))}
                                    </div>
                                )} */}

                                <div className="space-y-3">
                                    <span className="text-xs text-slate-400 dark:text-slate-500">Linked code</span>
                                    {activeRef.resolvedEntityIds?.length > 0 ? (
                                        activeRef.resolvedEntityIds.map((entity: any) => (
                                            <div
                                                key={entity._id}
                                                className="border border-slate-200 dark:border-slate-800 rounded-md p-3 space-y-2"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-mono text-sm font-medium text-slate-900 dark:text-white">
                                                        {entity.name}
                                                    </span>
                                                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400">
                                                        {entity.type}
                                                    </span>
                                                </div>
                                                <a
                                                    href={buildGithubUrl(entity.repositoryId, entity.filePath, entity.lineStart)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title={`${entity.filePath}:${entity.lineStart}`}
                                                    className="group flex items-center gap-1.5 min-w-0 font-mono text-xs text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                                >
                                                    <FileCode className="w-3.5 h-3.5 shrink-0" />
                                                    <span className="truncate">{entity.filePath}:{entity.lineStart}</span>
                                                    <ExternalLink className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </a>
                                                {entity.signature && (
                                                    <div className="bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 rounded-md px-2.5 py-2 text-xs font-mono overflow-x-auto whitespace-pre">
                                                        {entity.signature}
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-md p-4 text-center space-y-2">
                                            <Link2 className="w-5 h-5 text-slate-300 dark:text-slate-600 mx-auto" />
                                            <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                                                No linked code entity was resolved automatically. Review parameter signatures or rename mappings.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}