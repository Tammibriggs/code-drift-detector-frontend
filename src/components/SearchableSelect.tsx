"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, Check, Loader2, Plus } from "lucide-react";

interface SearchableSelectProps {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    repoFullName: string; // e.g., "owner/repo"
    type: "branch" | "folder";
}

const SearchableSelect = ({ value, onChange, placeholder, repoFullName, type }: SearchableSelectProps) => {
    const [query, setQuery] = useState(value);
    const [isOpen, setIsOpen] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [owner, repo] = repoFullName.split("/");

    // Debounced search logic for directories
    useEffect(() => {
        if (!isOpen) return;

        const fetchData = async () => {
            if (!owner || !repo) {
                setSuggestions([]);
                return;
            }
            setIsLoading(true);
            try {
                if (type === "branch") {
                    const res = await fetch(`/api/repos/branches?owner=${owner}&repo=${repo}`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        setSuggestions(data.filter(b => b.toLowerCase().includes(query.toLowerCase())).slice(0, 10));
                    }
                } else {
                    // Folder logic
                    const lastSlashIndex = query.lastIndexOf("/");
                    const searchPath = lastSlashIndex !== -1 ? query.slice(0, lastSlashIndex) : "";
                    const currentFolderQuery = lastSlashIndex !== -1 ? query.slice(lastSlashIndex + 1) : query;

                    const res = await fetch(`/api/repos/folders?owner=${owner}&repo=${repo}&path=${encodeURIComponent(searchPath)}`);
                    const data = await res.json();
                    if (Array.isArray(data)) {
                        const filtered = data
                            .filter(item => item.toLowerCase().startsWith(currentFolderQuery.toLowerCase()));
                        setSuggestions(filtered.slice(0, 10));
                    }
                }
            } catch (error) {
                console.error("Fetch error:", error);
            } finally {
                setIsLoading(false);
            }
        };

        const timer = setTimeout(fetchData, 500);
        return () => clearTimeout(timer);
    }, [query, isOpen, type, owner, repo]);

    useEffect(() => {
        setQuery(value);
    }, [value]);

    // Handle clicks outside to close dropdown and validate
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);

                // Validation on "blur" (click outside)
                if (query && query !== value) {
                    const trimmedQuery = query.trim();
                    const lastPart = type === "folder" && trimmedQuery.includes("/") ? trimmedQuery.split("/").pop() || "" : trimmedQuery;

                    const match = suggestions.find(s => s.toLowerCase() === lastPart.toLowerCase());
                    if (match) {
                        handleSelect(match);
                        setError(null);
                    } else {
                        setError(`Invalid ${type}. Please select from the list.`);
                        // If query is not empty and invalid, clear the previously selected value
                        onChange("");
                    }
                } else if (!query && value) {
                    // If they cleared the input completely, revert to the valid value
                    setQuery(value);
                    setError(null);
                } else {
                    setError(null);
                }
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [query, value, suggestions, type]);

    const handleSelect = (item: string) => {
        if (type === "folder") {
            const lastSlashIndex = query.lastIndexOf("/");
            const parentPath = lastSlashIndex !== -1 ? query.slice(0, lastSlashIndex + 1) : "";
            onChange(parentPath + item);
        } else {
            onChange(item);
        }
        setIsOpen(false);
        setError(null);
    };


    return (
        <div className="relative w-full" ref={containerRef}>
            <div className="relative group">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setError(null);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    className={`w-full pl-3 pr-10 py-2 bg-slate-50 dark:bg-slate-800/50 border rounded-lg text-sm text-slate-900 dark:text-slate-200 placeholder:text-slate-400 font-mono focus:outline-none transition-all ${error
                        ? "border-red-500 ring-4 ring-red-500/10"
                        : "border-slate-200 dark:border-slate-700 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                        }`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none text-slate-400 group-hover:text-slate-500">
                    {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                    ) : (
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                    )}
                </div>
            </div>

            {isOpen && (suggestions.length > 0 || query) && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="max-h-60 overflow-y-auto py-1.5">
                        {suggestions.map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelect(item)}
                                className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                            >
                                <span className="font-mono">{item}</span>
                                {(() => {
                                    const lastSlashIndex = query.lastIndexOf("/");
                                    const parentPath = lastSlashIndex !== -1 ? query.slice(0, lastSlashIndex + 1) : "";
                                    const fullPath = type === "folder" ? parentPath + item : item;
                                    return fullPath === value && <Check className="w-3.5 h-3.5 text-blue-500" />;
                                })()}
                            </button>
                        ))}

                        {suggestions.length === 0 && !isLoading && !query && (
                            <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400 italic text-center">
                                Start typing to see {type} suggestions...
                            </div>
                        )}
                    </div>
                </div>
            )}

            {error && (
                <p className="absolute top-full left-0 mt-1 text-[11px] font-medium text-red-500 animate-in fade-in slide-in-from-top-1 duration-200">
                    {error}
                </p>
            )}
        </div>
    );
};

export default SearchableSelect;
