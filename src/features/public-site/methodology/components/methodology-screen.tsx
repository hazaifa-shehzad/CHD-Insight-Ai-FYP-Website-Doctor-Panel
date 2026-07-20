import { ClinicalModelSection } from "@/features/methodology/components/clinical-model-section";
import { DataPipeline } from "@/features/methodology/components/data-pipeline";
import { EvaluationProcess } from "@/features/methodology/components/evaluation-process";
import { ExplainabilityMethods } from "@/features/methodology/components/explainability-methods";
import { FusionModelSection } from "@/features/methodology/components/fusion-model-section";
import { ImageModelSection } from "@/features/methodology/components/image-model-section";
import { MethodologyDisclaimer } from "@/features/methodology/components/methodology-disclaimer";
import { MethodologyHero } from "@/features/methodology/components/methodology-hero";

export function MethodologyScreen() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <MethodologyHero />
      <DataPipeline />
      <ImageModelSection />
      <ClinicalModelSection />
      <FusionModelSection />
      <ExplainabilityMethods />
      <EvaluationProcess />
      <MethodologyDisclaimer />
    </main>
  );
}
