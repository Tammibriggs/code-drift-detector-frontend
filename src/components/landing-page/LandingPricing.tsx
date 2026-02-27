"use client";

import React from "react";
import SectionBadge from "@/components/SectionBadge";
import PricingCard from "@/components/PricingCard";

const LandingPricing = () => {
    const userTier: string = "free"; // Placeholder

    return (
        <section
            id="pricing"
            className="py-24 bg-slate-50 dark:bg-slate-950 relative border-t border-slate-200 dark:border-slate-900/50"
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <SectionBadge text="Pricing" />
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mt-4 mb-4">
                        Predictable pricing for scaling teams
                    </h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    <PricingCard
                        title="Free Forever"
                        price="Free"
                        description="Perfect for hobbyists and solo developers getting started."
                        requiresKey={true}
                        isActive={userTier === "free"}
                        features={[
                            {
                                text: "200 scan credits per month",
                                included: true,
                                note: "1 credit per document identified for potential updates",
                            },
                            {
                                text: "Diff editor for reviewing suggestions",
                                included: true,
                            },
                            {
                                text: "1 Workspace",
                                included: true,
                            },
                            {
                                text: "Monorepo Docs Support",
                                included: true,
                            },
                            { text: "Unlimited scan credits", included: false },
                        ]}
                        ctaText="Get Started"
                        ctaVariant="outline"
                    />
                    <PricingCard
                        title="Pro"
                        price="$7"
                        description="For professional developers and small teams needing more power."
                        requiresKey={true}
                        isActive={userTier === "pro"}
                        highlighted={true}
                        comingSoon={true}
                        features={[
                            { text: "Unlimited scan credits", included: true },
                            {
                                text: "Diff editor for reviewing suggestions",
                                included: true,
                            },
                            { text: "3 Workspaces", included: true },
                            {
                                text: "Monorepo and External Docs Support",
                                included: true,
                            },
                        ]}
                        ctaText="Upgrade to Pro"
                        ctaVariant="glow"
                    />
                    <PricingCard
                        title="Enterprise"
                        price="$35"
                        description="Complete solution for organizations. No API key required."
                        requiresKey={false}
                        isActive={userTier === "enterprise"}
                        comingSoon={true}
                        features={[
                            {
                                text: "500 scan credits",
                                included: true,
                            },
                            {
                                text: "Diff editor for reviewing suggestions",
                                included: true,
                            },
                            { text: "10 Workspaces", included: true },
                            {
                                text: "Monorepo and External Docs Support",
                                included: true,
                            },
                            { text: "Priority Support & SLAs", included: true },
                        ]}
                        ctaText="Contact Sales"
                        ctaVariant="outline"
                    />
                </div>
            </div>
        </section>
    );
};

export default LandingPricing;
