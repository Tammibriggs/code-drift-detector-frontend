import { Metadata } from "next";
import LandingNavbar from "@/components/landing-page/LandingNavbar";
import LandingHero from "@/components/landing-page/LandingHero";
import LandingDocTypes from "@/components/landing-page/LandingDocTypes";
import LandingQuote from "@/components/landing-page/LandingQuote";
import LandingProblem from "@/components/landing-page/LandingProblem";
import LandingWorkflow from "@/components/landing-page/LandingWorkflow";
import LandingTestimonials from "@/components/landing-page/LandingTestimonials";
import LandingEcosystem from "@/components/landing-page/LandingEcosystem";
import LandingPricing from "@/components/landing-page/LandingPricing";
import LandingFaq from "@/components/landing-page/LandingFaq";
import LandingFooter from "@/components/landing-page/LandingFooter";

export const metadata: Metadata = {
  title: "FluentDocs | Release Safety & Documentation Infrastructure",
  description: "FluentDocs is an automated control layer that monitors PRs and support signals to prevent documentation debt. Ship code with confidence.",
};

export default function Home() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 font-sans selection:bg-blue-500/30 transition-colors duration-300">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingDocTypes />
        <LandingQuote />
        <LandingProblem />
        <LandingWorkflow />
        {/* <LandingTestimonials /> */}
        <LandingEcosystem />
        {/* <LandingPricing /> */}
        <LandingFaq />
      </main>
      <LandingFooter />
    </div>
  );
}
