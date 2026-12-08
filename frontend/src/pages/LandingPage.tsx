import { ScrollProgressBar } from "../landing/ScrollProgressBar";
import { LandingHeader } from "../landing/LandingHeader";
import { HeroSection } from "../landing/HeroSection";
import { RuntimeMarqueeSection } from "../landing/RuntimeMarqueeSection";
import { HowItWorksSection } from "../landing/HowItWorksSection";
import { FeatureGridSection } from "../landing/FeatureGridSection";
import { TestimonialsSection } from "../landing/TestimonialsSection";
import { TechStripSection } from "../landing/TechStripSection";
import { CtaFooterSection } from "../landing/CtaFooterSection";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 selection:bg-indigo-500 selection:text-white overflow-x-clip font-sans antialiased">
      {/* 0. Slim Document Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* 1. Sticky Navigation Header */}
      <LandingHeader />

      <main>
        {/* 2. Hero Section with Interactive Multiplayer Workbench */}
        <HeroSection />

        {/* 3. Runtime & Infrastructure Trust Strip */}
        <RuntimeMarqueeSection />

        {/* 4. How It Works (3 Steps) */}
        <HowItWorksSection />

        {/* 5. Asymmetric Bento Feature Matrix */}
        <FeatureGridSection />

        {/* 6. Developer Social Proof */}
        <TestimonialsSection />

        {/* 7. Trust / Tech Spec Strip */}
        <TechStripSection />
      </main>

      {/* 8. Final High-Impact CTA & Structured Footer */}
      <CtaFooterSection />
    </div>
  );
}
