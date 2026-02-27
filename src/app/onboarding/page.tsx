import { Metadata } from "next";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
    title: "Set Up FluentDocs | Onboarding",
    description:
        "Configure FluentDocs in minutes. Connect GitHub, select repositories, and start detecting documentation gaps.",
};

export default function OnboardingPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 font-sans selection:bg-blue-500/30 transition-colors duration-300">
            <OnboardingWizard />
        </div>
    );
}
