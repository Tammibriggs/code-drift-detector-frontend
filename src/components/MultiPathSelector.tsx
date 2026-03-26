"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, Loader2, X, Plus, Folder } from "lucide-react";

interface MultiPathSelectorProps {
    paths: string[];
    onChange: (paths: string[]) => void;
    placeholder: string;
    repoFullName: string;
    helperText?: React.ReactNode;
}

const MultiPathSelector = ({ paths, onChange, placeholder, repoFullName, helperText }: MultiPathSelectorProps) => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [owner, repo] = repoFullName.split("/");

    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            if (!owner || !repo) {
                setSuggestions([]);
                return;
            }
            setIsLoading(true);
            try {
                const lastSlashIndex = query.lastIndexOf("/");
                const searchPath = lastSlashIndex !== -1 ? query.slice(0, lastSlashIndex) : "";
                const currentFolderQuery = lastSlashIndex !== -1 ? query.slice(lastSlashIndex + 1) : query;

                const res = await fetch(`/api/repos/folders?owner=${owner}&repo=${repo}&path=${encodeURIComponent(searchPath)}`);
                const data = await res.json();
                if (Array.isArray(data)) {
                    // Filter based on query for items in the current folder
                    const filtered = data
                        .filter(item => !paths.includes(lastSlashIndex !== -1 ? `${searchPath}/${item}` : item))
                        .filter(item => item.toLowerCase().startsWith(currentFolderQuery.toLowerCase()));

                    setSuggestions(filtered.slice(0, 10));
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setIsLoading(false);
            }
        };

        const timer = setTimeout(fetchData, 500);
        return () => clearTimeout(timer);
    }, [query, isOpen, owner, repo, paths]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);

                if (query && query.trim()) {
                    const trimmedQuery = query.trim();
                    const lastSlashIndex = trimmedQuery.lastIndexOf("/");
                    const currentPart = lastSlashIndex !== -1 ? trimmedQuery.slice(lastSlashIndex + 1) : trimmedQuery;

                    const match = suggestions.find(s => s.toLowerCase() === currentPart.toLowerCase());
                    if (match) {
                        handleSelect(match);
                        setError(null);
                    } else {
                        setError(`Invalid path: "${trimmedQuery}". Please select from the list.`);
                    }
                } else {
                    setError(null);
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [query, suggestions]);

    const handleSelect = (item: string) => {
        const trimmedQuery = query.trim();
        const lastSlashIndex = trimmedQuery.lastIndexOf("/");
        const parentPath = lastSlashIndex !== -1 ? trimmedQuery.slice(0, lastSlashIndex + 1) : "";
        const fullPath = parentPath + item;

        if (!paths.includes(fullPath)) {
            onChange([...paths, fullPath]);
        }
        setQuery("");
        setIsOpen(false);
        setError(null);
    };

    const removePath = (pathToRemove: string) => {
        onChange(paths.filter(v => v !== pathToRemove));
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && query) {
            e.preventDefault();
            const trimmedQuery = query.trim();
            const lastSlashIndex = trimmedQuery.lastIndexOf("/");
            const currentPart = lastSlashIndex !== -1 ? trimmedQuery.slice(lastSlashIndex + 1) : trimmedQuery;

            // Only select if it matches a suggestion
            const match = suggestions.find(s => s.toLowerCase() === currentPart.toLowerCase());
            if (match) {
                handleSelect(match);
            }
        }
    };

    return (
        <div className="relative w-full" ref={containerRef}>
            <div className={`min-h-[42px] p-1.5 flex flex-wrap gap-2 bg-slate-50 dark:bg-slate-800/50 border rounded-lg focus-within:ring-2 transition-all ${error
                ? "border-red-500 focus-within:ring-red-500/10 focus-within:border-red-500"
                : "border-slate-200 dark:border-slate-700 focus-within:ring-blue-500/30 focus-within:border-blue-500"
                }`}>
                {paths.map((path, idx) => (
                    <div
                        key={idx}
                        className="flex items-center gap-1.5 pl-2 pr-1 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-md text-xs font-mono text-slate-700 dark:text-slate-200 shadow-sm"
                    >
                        <span>{path}</span>
                        <button
                            onClick={() => removePath(path)}
                            className="p-0.5 hover:bg-slate-100 dark:hover:bg-slate-600 rounded transition-colors"
                        >
                            <X className="w-3 h-3 text-slate-400" />
                        </button>
                    </div>
                ))}

                <div className="flex-1 relative min-w-[120px]">
                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => {
                            const val = e.target.value;
                            if (val.includes(",")) {
                                const parts = val.split(",");
                                const lastPart = parts[parts.length - 2].trim();
                                // We check if the lastPart (trimmed) matches any suggestion
                                // suggestions are just names (e.g. "src")
                                const match = suggestions.find(s => s.toLowerCase() === lastPart.toLowerCase() || (lastPart.includes('/') && s.toLowerCase() === lastPart.split('/').pop()?.toLowerCase()));

                                if (match) {
                                    handleSelect(match);
                                    setError(null);
                                    return;
                                } else {
                                    setError(`Invalid path: "${lastPart}". Please select from the list.`);
                                }
                            }
                            setQuery(val);
                            setError(null);
                            setIsOpen(true);
                        }}
                        onFocus={() => setIsOpen(true)}
                        onKeyDown={handleKeyDown}
                        placeholder={paths.length === 0 ? placeholder : ""}
                        className="w-full h-full min-h-[28px] px-2 bg-transparent border-none text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none"
                    />

                    <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none text-slate-400">
                        {isLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                        ) : (
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                        )}
                    </div>
                </div>
            </div>

            {isOpen && (suggestions.length > 0 || query) && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="max-h-60 overflow-y-auto py-1.5">
                        {/* <div className="px-3 pb-1 mb-1 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Suggestions</span>
                        </div> */}

                        {suggestions.map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelect(item)}
                                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                            >
                                <Folder className="w-3.5 h-3.5 text-slate-400" />
                                <span className="font-mono">{item}</span>
                            </button>
                        ))}

                        {suggestions.length === 0 && !isLoading && !query && (
                            <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 italic text-center">
                                Start typing to see folder suggestions...
                            </div>
                        )}
                    </div>
                </div>
            )}

            {(error || helperText) && (
                <div className="mt-1.5 px-1 min-h-[14px]">
                    {error ? (
                        <p className="text-[11px] font-medium text-red-500 animate-in fade-in slide-in-from-top-1 duration-200">
                            {error}
                        </p>
                    ) : (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-tight">
                            {helperText}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MultiPathSelector;
