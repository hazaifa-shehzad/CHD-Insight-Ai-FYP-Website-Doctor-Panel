import { DisclaimerSection } from "@/features/home/components/disclaimer-section";
import { ExplainabilitySection } from "@/features/home/components/explainability-section";
import { FeaturesSection } from "@/features/home/components/features-section";
import { FinalCta } from "@/features/home/components/final-cta";
import { HeroSection } from "@/features/home/components/hero-section";
import { MultimodalSection } from "@/features/home/components/multimodal-section";
import { ResearchSection } from "@/features/home/components/research-section";
import { TrustSection } from "@/features/home/components/trust-section";
import { WorkflowSection } from "@/features/home/components/workflow-section";

export function HomeScreen() {
  return (
    <main className="overflow-x-clip bg-background text-foreground">
      <HeroSection />
      <TrustSection />
      <FeaturesSection />
      <WorkflowSection />
      <MultimodalSection />
      <ExplainabilitySection />
      <ResearchSection />
      <DisclaimerSection />
      <FinalCta />
    </main>
  );
}
