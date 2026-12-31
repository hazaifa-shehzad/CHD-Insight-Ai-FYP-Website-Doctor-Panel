import { FinalCta } from "@/features/home/components/final-cta";
import { HeartStage } from "@/features/home/components/heart-stage";
import { PrevalenceSection } from "@/features/home/components/prevalence-section";
import { ResearchSection } from "@/features/home/components/research-section";
import { ScopeSection } from "@/features/home/components/scope-section";
import { StudySection } from "@/features/home/components/study-section";
import { WorkflowSection } from "@/features/home/components/workflow-section";

export function HomeScreen() {
  return (
    <main className="bg-background text-foreground">
      <HeartStage />
      <PrevalenceSection />
      <WorkflowSection />
      <StudySection />
      <ScopeSection />
      <ResearchSection />
      <FinalCta />
    </main>
  );
}
