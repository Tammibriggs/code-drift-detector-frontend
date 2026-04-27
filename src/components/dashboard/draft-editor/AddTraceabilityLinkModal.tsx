import React, { useState, useEffect } from "react";
import { Link2, Search, Loader2, X } from "lucide-react";

interface CodeEntity {
    _id: string;
    name: string;
    type: string;
    filePath: string;
    signature: string;
}

interface AddTraceabilityLinkModalProps {
    isOpen: boolean;
    onClose: () => void;
    projectId: string;
    docPageId: string;
    selectedText: string;
    onLinkAdded: (newLink: any) => void;
}

const AddTraceabilityLinkModal: React.FC<AddTraceabilityLinkModalProps> = ({
    isOpen,
    onClose,
    projectId,
    docPageId,
    selectedText,
    onLinkAdded,
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [results, setResults] = useState<CodeEntity[]>([]);
    const [selectedEntity, setSelectedEntity] = useState<CodeEntity | null>(null);
    const [linkageReason, setLinkageReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Debounced search
    useEffect(() => {
        if (!isOpen) {
            setSearchQuery("");
            setResults([]);
            setSelectedEntity(null);
            setLinkageReason("");
            setError(null);
            return;
        }

        if (searchQuery.trim().length < 2) {
            setResults([]);
            return;
        }

        const fetchResults = async () => {
            setIsSearching(true);
            try {
                const res = await fetch(`/api/code-entities/search?q=${encodeURIComponent(searchQuery)}&projectId=${projectId}`);
                if (!res.ok) throw new Error("Search failed");
                const data = await res.json();
                setResults(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsSearching(false);
            }
        };

        const timer = setTimeout(fetchResults, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, projectId, isOpen]);

    const handleSubmit = async () => {
        if (!selectedEntity) return;

        setIsSubmitting(true);
        setError(null);

        try {
            const payload = {
                docPageId,
                projectId,
                rawText: selectedText,
                resolvedEntityIds: [selectedEntity._id],
                linkageReason: linkageReason.trim() || null,
            };

            const response = await fetch("/api/doc-references", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "Failed to create link");
            }

            const data = await response.json();
            onLinkAdded({
                id: data.data._id,
                rawText: data.data.rawText,
                resolvedEntityName: selectedEntity.name,
                resolvedEntityType: selectedEntity.type,
                isStale: false,
                creationMethod: "manual"
            });
            onClose();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Link2 className="w-5 h-5 text-indigo-500" />
                            Add Traceability Link
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Link documentation text to a specific code entity in your repository.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-6">
                    {/* Selected Text Preview */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                            Selected Text
                        </label>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-700 dark:text-slate-300">
                            {selectedText}
                        </div>
                    </div>

                    {/* Entity Search */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                            Link To Code Entity
                        </label>

                        {!selectedEntity ? (
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search for functions, endpoints, types..."
                                    className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                {isSearching && (
                                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 animate-spin" />
                                )}

                                {/* Search Results Dropdown */}
                                {searchQuery.length >= 2 && (
                                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden z-10 max-h-60 overflow-y-auto">
                                        {results.length === 0 && !isSearching ? (
                                            <div className="p-4 text-center text-sm text-slate-500">
                                                No code entities found.
                                            </div>
                                        ) : (
                                            <ul className="divide-y divide-slate-100 dark:divide-slate-700/50">
                                                {results.map((entity) => (
                                                    <li key={entity._id}>
                                                        <button
                                                            onClick={() => setSelectedEntity(entity)}
                                                            className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors focus:outline-none"
                                                        >
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                                                                    {entity.name}
                                                                </span>
                                                                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                                                    {entity.type}
                                                                </span>
                                                            </div>
                                                            <div className="text-xs text-slate-500 truncate">
                                                                {entity.filePath}
                                                            </div>
                                                        </button>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 p-3 rounded-lg">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-300">
                                            {selectedEntity.name}
                                        </span>
                                        <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-500">
                                            {selectedEntity.type}
                                        </span>
                                    </div>
                                    <div className="text-xs text-indigo-600/70 dark:text-indigo-400/70 truncate">
                                        {selectedEntity.filePath}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedEntity(null)}
                                    className="p-1.5 text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 rounded-md transition-colors"
                                    title="Clear selection"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Reason Field */}
                    <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                            Reason for Linkage (Optional)
                        </label>
                        <textarea
                            value={linkageReason}
                            onChange={(e) => setLinkageReason(e.target.value)}
                            placeholder="Help the AI understand why this documentation applies to the selected code component..."
                            className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] resize-none"
                        />
                    </div>

                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 text-sm border border-red-200 dark:border-red-500/20">
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedEntity || isSubmitting}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg shadow-sm shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                        ) : (
                            "Create Link"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AddTraceabilityLinkModal;
