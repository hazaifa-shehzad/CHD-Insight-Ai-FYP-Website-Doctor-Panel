import { AboutHero } from "@/features/about/components/about-hero";
import { ClinicalPurposeSection } from "@/features/about/components/clinical-purpose-section";
import { ObjectivesSection } from "@/features/about/components/objectives-section";
import { ProblemSection } from "@/features/about/components/problem-section";
import { ProjectScopeSection } from "@/features/about/components/project-scope-section";
import { TeamSection } from "@/features/about/components/team-section";
import { TechnologyOverview } from "@/features/about/components/technology-overview";

export function AboutScreen() {
  return (
    <main className="overflow-x-clip bg-background text-foreground">
      <AboutHero />
      <ProblemSection />
      <ObjectivesSection />
      <ProjectScopeSection />
      <TechnologyOverview />
      <TeamSection />
      <ClinicalPurposeSection />
    </main>
  );
}
