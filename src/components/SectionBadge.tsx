import React from "react";

export type SectionBadgeProps = {
    text: string;
};

const SectionBadge: React.FC<SectionBadgeProps> = ({ text }) => (
    <span className="inline-block px-3 py-1 mb-4 text-xs font-medium tracking-wider text-blue-600 dark:text-cyan-400 uppercase bg-blue-50 dark:bg-cyan-950/30 border border-blue-200 dark:border-cyan-900 rounded-full">
        {text}
    </span>
);

export default SectionBadge;
