"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useTheme } from "next-themes";
import { TraceabilityLinkData } from "@/types/traceability";
import { CodeBlockLinkBadge, InlineCodeGutter } from "./TraceabilityGutter";

interface MarkdownPreviewProps {
    content: string;
    traceabilityLinks?: TraceabilityLinkData[];
}

const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ content, traceabilityLinks = [] }) => {
    const { resolvedTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const components: any = {
        h1: ({ children }: any) => (
            <h1 className="text-4xl font-extrabold mt-12 mb-6 pb-3 border-b-2 border-slate-100 dark:border-slate-800 text-slate-900 dark:text-white tracking-tight">
                {children}
            </h1>
        ),
        h2: ({ children }: any) => (
            <h2 className="text-2xl font-bold mt-10 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800/50 text-slate-800 dark:text-slate-100 tracking-tight">
                {children}
            </h2>
        ),
        h3: ({ children }: any) => (
            <h3 className="text-xl font-bold mt-8 mb-3 text-slate-800 dark:text-slate-200 tracking-tight">
                {children}
            </h3>
        ),
        h4: ({ children }: any) => (
            <h4 className="text-lg font-semibold mt-6 mb-2 text-slate-700 dark:text-slate-300">
                {children}
            </h4>
        ),
        p: ({ children }: any) => (
            <p className="leading-relaxed mb-6 text-slate-600 dark:text-slate-400 text-lg">
                {children}
            </p>
        ),
        ul: ({ children }: any) => (
            <ul className="list-disc pl-6 mb-6 space-y-3 text-slate-600 dark:text-slate-400 text-lg">
                {children}
            </ul>
        ),
        ol: ({ children }: any) => (
            <ol className="list-decimal pl-6 mb-6 space-y-3 text-slate-600 dark:text-slate-400 text-lg">
                {children}
            </ol>
        ),
        li: ({ children }: any) => (
            <li className="pl-2 marker:text-indigo-500 dark:marker:text-indigo-400">{children}</li>
        ),
        blockquote: ({ children }: any) => (
            <blockquote className="border-l-4 border-indigo-500/50 dark:border-indigo-500/30 pl-6 py-2 my-8 italic text-slate-600 dark:text-slate-400 bg-indigo-50/20 dark:bg-indigo-500/5 rounded-r-lg shadow-sm">
                {children}
            </blockquote>
        ),
        code: ({ node, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || "");
            const language = match ? match[1] : "";
            const isBlock = !!match || String(children).includes("\n");
            const rawText = String(children).replace(/\n$/, "");

            // Find ALL matching traceability links for this code snippet
            const matchingLinks = traceabilityLinks.filter(
                (link) => rawText.includes(link.rawText) || link.rawText.includes(rawText)
            );

            if (isBlock) {
                // Code block with badge in header if links match
                return (
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 my-8 shadow-md">
                        <div className="bg-slate-50 dark:bg-[#1e1e1e] px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div className="flex space-x-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Traceability link badge (only if this code block has matching links) */}
                                {matchingLinks.length > 0 && (
                                    <CodeBlockLinkBadge matchingLinks={matchingLinks} />
                                )}
                                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 font-bold">
                                    {language || "code"}
                                </span>
                            </div>
                        </div>
                        <SyntaxHighlighter
                            style={isDark ? oneDark : oneLight}
                            language={language || "text"}
                            PreTag="div"
                            showLineNumbers={true}
                            customStyle={{
                                margin: 0,
                                padding: "1.5rem",
                                fontSize: "14px",
                                lineHeight: "1.6",
                                backgroundColor: isDark ? "#282c34" : "#fafafa",
                                fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                            }}
                            lineNumberStyle={{
                                minWidth: "3em",
                                paddingRight: "1.5em",
                                color: isDark ? "#4b5263" : "#a0a1a7",
                                opacity: 0.5,
                                textAlign: "right",
                                userSelect: "none",
                            }}
                            {...props}
                        >
                            {rawText}
                        </SyntaxHighlighter>
                    </div>
                );
            }

            // Inline code
            const inlineCode = (
                <code
                    className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.5 rounded text-[0.9em] font-mono font-medium border border-indigo-100 dark:border-indigo-500/20"
                    {...props}
                >
                    {children}
                </code>
            );

            // Wrap with gutter if there's a matching link
            if (matchingLinks.length > 0) {
                return (
                    <InlineCodeGutter linkData={matchingLinks[0]}>
                        {inlineCode}
                    </InlineCodeGutter>
                );
            }

            return inlineCode;
        },
        table: ({ children }: any) => (
            <div className="overflow-x-auto my-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <table className="w-full border-collapse text-left">
                    {children}
                </table>
            </div>
        ),
        thead: ({ children }: any) => (
            <thead className="bg-slate-50 dark:bg-slate-800/80">
                {children}
            </thead>
        ),
        th: ({ children }: any) => (
            <th className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 uppercase tracking-widest">
                {children}
            </th>
        ),
        td: ({ children }: any) => (
            <td className="px-6 py-4 text-sm border-b border-slate-100 dark:border-slate-800/50 text-slate-600 dark:text-slate-400 leading-relaxed">
                {children}
            </td>
        ),
        hr: () => (
            <hr className="my-12 border-slate-200 dark:border-slate-800" />
        ),
        strong: ({ children }: any) => (
            <strong className="font-bold text-slate-900 dark:text-slate-100 italic-none">
                {children}
            </strong>
        ),
        a: ({ children, href }: any) => (
            <a
                href={href}
                className="text-indigo-600 dark:text-indigo-400 font-medium underline underline-offset-4 decoration-indigo-500/30 hover:decoration-indigo-500 transition-all"
                target="_blank"
                rel="noopener noreferrer"
            >
                {children}
            </a>
        ),
    };

    return (
        <div className="h-full overflow-y-auto bg-white dark:bg-slate-900 px-12 py-4 scroll-smooth">
            <div className="max-w-3xl mx-auto">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={components}
                >
                    {content}
                </ReactMarkdown>
            </div>
        </div>
    );
};

export default MarkdownPreview;
