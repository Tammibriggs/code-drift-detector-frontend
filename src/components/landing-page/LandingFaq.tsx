"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import SectionBadge from "@/components/SectionBadge";

function FaqItem({ question, answer }: { question: string; answer: string }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <div className="border-b border-slate-200 dark:border-slate-800">
            <button
                className="w-full py-6 flex justify-between items-center text-left focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="font-semibold text-lg text-slate-900 dark:text-white cursor-pointer">{question}</span>
                <ChevronDown className={`w-5 h-5 cursor-pointer text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>
            {isOpen && (
                <div className="pb-6 text-slate-600 dark:text-slate-400 leading-relaxed">
                    {answer}
                </div>
            )}
        </div>
    );
}

const LandingFaq = () => {
    return (
        <section
            id="faq"
            className="py-24 bg-white dark:bg-slate-900/30 border-t border-slate-200 dark:border-slate-800/50"
        >
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    {/* <SectionBadge text="FAQ" /> */}
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-4">
                        Got Questions?
                    </h2>
                </div>

                <div className="space-y-2">
                    <FaqItem
                        question="Is this all done by AI?"
                        answer="No. To ensure consistency and accuracy, we use a deterministic-first approach. FluentDocs combines AST-based static analysis, custom filtering heuristics, and LLM fallbacks to map your documentation directly to your codebase. Drifts identified through static analysis are marked as high confidence, while additional drifts identified by our LLM fallback are assigned a medium confidence score."
                    />
                    <FaqItem
                        question="Does FluentDocs generate OpenAPI or Swagger specs?"
                        answer="No. FluentDocs strictly focuses on non-reference documentation such as how-to guides, onboarding steps and tutorials. We complement existing auto-generated reference docs by managing the human-written context around them."
                    />
                    <FaqItem
                        question="What types of documentation do you handle?"
                        answer="For now, we are focused on developer documentation that includes code context—such as tutorials, how-tos, and integration guides. We hope to expand our efforts to other forms of documentation in the future."
                    />
                    <FaqItem
                        question="Does FluentDocs store my source code?"
                        answer="No. FluentDocs never stores your full source code. We index lightweight code identifiers — function names, endpoint paths, type signatures — to build traceability links between your code and documentation. Documentation page content is indexed for gap detection. All data is encrypted at rest and in transit, and you can revoke access at any time from your GitHub App settings."
                    />
                    <FaqItem
                        question="How does During Release monitoring work?"
                        answer="FluentDocs connects to your GitHub repositories via a GitHub App. It listens to pull request events, analyzes diffs, and checks for API signature modifications or breaking changes. If an impact is detected, it posts a PR comment with an AI-generated starter draft for the impacted documentation and optionally blocks merge until the drift is resolved."
                    />
                    <FaqItem
                        question="Can it monitor our support tickets?"
                        answer="Yes! Post-release monitoring integrates with Zendesk, Discord, Slack, and Gmail. When it detects a high density of similar inquiries, it triggers a suggestion card in your dashboard to update your FAQs or troubleshooting guides."
                    />
                </div>
            </div>
        </section>
    );
};

export default LandingFaq;
