import { ClinicalProcessingStep } from "@/features/how-it-works/components/clinical-processing-step";
import { ExplainabilityStep } from "@/features/how-it-works/components/explainability-step";
import { FusionStep } from "@/features/how-it-works/components/fusion-step";
import { ImageProcessingStep } from "@/features/how-it-works/components/image-processing-step";
import { ReportGenerationStep } from "@/features/how-it-works/components/report-generation-step";
import { WorkflowHero } from "@/features/how-it-works/components/workflow-hero";
import { WorkflowTimeline } from "@/features/how-it-works/components/workflow-timeline";

export function HowItWorksScreen() {
  return (
    <main className="overflow-x-clip bg-background text-foreground">
      <WorkflowHero />
      <WorkflowTimeline />
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <ImageProcessingStep />
        <ClinicalProcessingStep />
        <FusionStep />
        <ExplainabilityStep />
        <ReportGenerationStep />
      </div>
    </main>
  );
}
