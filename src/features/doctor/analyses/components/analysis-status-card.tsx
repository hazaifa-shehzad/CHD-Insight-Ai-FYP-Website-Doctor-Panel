import { AnalysisProgress } from "./analysis-progress";
import type { Analysis } from "../types/analysis.types";
interface AnalysisStatusCardProps {
  analysis: Analysis;
}

export function AnalysisStatusCard({ analysis }: AnalysisStatusCardProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
      aria-labelledby="analysis-status-title"
    >
      <div aria-live="polite">
        <h2
          id="analysis-status-title"
          className="text-xl font-semibold text-foreground"
        >
          {analysis.currentStep}
        </h2>
        <p className="mt-1 leading-7 text-muted-foreground">
          {analysis.message}
        </p>
      </div>
      <div className="mt-5">
        <AnalysisProgress progress={analysis.progress} />
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        Requested {new Date(analysis.createdAt).toLocaleString()} - Attempt{" "}
        {analysis.version}. Progress updates at server checkpoints.
      </p>
    </section>
  );
}
