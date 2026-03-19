import React, { useState, useEffect, useRef } from "react";
import { Link2 } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface AddTraceabilityLinkToolbarProps {
    containerRef: React.RefObject<HTMLDivElement>;
    onAddLink: (selectedText: string) => void;
}

const AddTraceabilityLinkToolbar: React.FC<AddTraceabilityLinkToolbarProps> = ({
    containerRef,
    onAddLink
}) => {
    const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
    const [selectedText, setSelectedText] = useState("");
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const handleSelectionChange = () => {
            const selection = window.getSelection();
            if (!selection || selection.isCollapsed) {
                setIsVisible(false);
                return;
            }

            // Check if selection is inside our container
            if (containerRef.current && containerRef.current.contains(selection.anchorNode)) {
                const text = selection.toString().trim();
                if (text.length > 0) {
                    const range = selection.getRangeAt(0);
                    const rect = range.getBoundingClientRect();

                    setSelectedText(text);
                    setSelectionRect(rect);
                    setIsVisible(true);
                } else {
                    setIsVisible(false);
                }
            } else {
                setIsVisible(false);
            }
        };

        document.addEventListener("selectionchange", handleSelectionChange);

        // Hide on scroll to prevent detached floating toolbars
        const container = containerRef.current;
        if (container) {
            container.addEventListener("scroll", () => setIsVisible(false));
        }

        return () => {
            document.removeEventListener("selectionchange", handleSelectionChange);
            if (container) {
                container.removeEventListener("scroll", () => setIsVisible(false));
            }
        };
    }, [containerRef]);

    if (!isVisible || !selectionRect) return null;

    // Calculate position relative to viewport
    // The popover will be rendered in a portal, so fixed positioning works
    const top = selectionRect.top - 45; // 45px above selection
    const left = selectionRect.left + (selectionRect.width / 2);

    return (
        <div
            className="fixed z-50 animate-in fade-in zoom-in-95 duration-200"
            style={{
                top: `${Math.max(10, top)}px`,
                left: `${left}px`,
                transform: 'translateX(-50%)'
            }}
        >
            <button
                onClick={() => {
                    onAddLink(selectedText);
                    setIsVisible(false);
                    window.getSelection()?.removeAllRanges();
                }}
                className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg shadow-xl shadow-slate-900/20 text-sm font-medium hover:scale-105 transition-transform"
            >
                <Link2 className="w-4 h-4" />
                Add Traceability Link
            </button>
            {/* Minimal pointer triangle */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-100 rotate-45" />
        </div>
    );
};

export default AddTraceabilityLinkToolbar;
