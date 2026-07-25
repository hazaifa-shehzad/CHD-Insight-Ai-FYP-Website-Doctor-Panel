import { DoctorPortalPreview } from "@/features/home/components/doctor-portal-preview";
import { FeaturesSection } from "@/features/home/components/features-section";
import { FinalCta } from "@/features/home/components/final-cta";
import { HeroSection } from "@/features/home/components/hero-section";
import { ResearchSection } from "@/features/home/components/research-section";
import { TrustSection } from "@/features/home/components/trust-section";
import { WorkflowSection } from "@/features/home/components/workflow-section";
import { PublicSafetyNote } from "@/components/public-safety-note";

export function HomeScreen() {
  return (
    <main className="overflow-x-clip bg-background text-foreground">
      <HeroSection />
      <TrustSection />
      <FeaturesSection />
      <WorkflowSection />
      <DoctorPortalPreview />
      <ResearchSection />
      <PublicSafetyNote />
      <FinalCta />
    </main>
  );
}
