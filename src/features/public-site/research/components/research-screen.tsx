import { DatasetOverview } from "@/features/research/components/dataset-overview";
import { EvaluationMetrics } from "@/features/research/components/evaluation-metrics";
import { FutureResearch } from "@/features/research/components/future-research";
import { ResearchContribution } from "@/features/research/components/research-contribution";
import { ResearchHero } from "@/features/research/components/research-hero";
import { ResearchLimitations } from "@/features/research/components/research-limitations";
import { ResearchObjectives } from "@/features/research/components/research-objectives";

export function ResearchScreen() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <ResearchHero />
      <DatasetOverview />
      <ResearchObjectives />
      <ResearchContribution />
      <EvaluationMetrics />
      <ResearchLimitations />
      <FutureResearch />
    </main>
  );
}
