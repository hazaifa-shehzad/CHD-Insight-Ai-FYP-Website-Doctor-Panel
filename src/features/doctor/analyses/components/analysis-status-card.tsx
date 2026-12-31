import { FiCheck, FiLoader } from "react-icons/fi";
import { AnalysisProgress } from "@/features/analyses/components/analysis-progress";
import {
  ANALYSIS_PROGRESS_BY_STATUS,
  PROCESSING_ANALYSIS_STATUSES,
} from "@/features/analyses/constants/analysis.constants";
import type { Analysis } from "@/features/analyses/types/analysis.types";
import { getAnalysisStatusMeta } from "@/features/analyses/utils/analysis-status.utils";

interface AnalysisStatusCardProps {
  analysis: Analysis;
}

const STAGES = [...PROCESSING_ANALYSIS_STATUSES];

/** The stages in order, so the doctor can see how far the analysis is. */
export function AnalysisStatusCard({ analysis }: AnalysisStatusCardProps) {
  const meta = getAnalysisStatusMeta(analysis.status);
  const reached = ANALYSIS_PROGRESS_BY_STATUS[analysis.status];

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
          {analysis.currentStep || meta.label}
        </h2>
        <p className="mt-1 leading-7 text-muted-foreground">
          {analysis.message || meta.description}
        </p>
      </div>
      <div className="mt-5">
        <AnalysisProgress progress={analysis.progress} />
      </div>
      <ol className="mt-6 space-y-3 border-t border-border pt-5">
        {STAGES.map((stage) => {
          const isCurrent = stage === analysis.status;
          const isDone = ANALYSIS_PROGRESS_BY_STATUS[stage] < reached;

          return (
            <li
              key={stage}
              aria-current={isCurrent ? "step" : undefined}
              className={`flex items-center gap-3 ${
                isCurrent
                  ? "font-semibold text-foreground"
                  : isDone
                    ? "text-foreground"
                    : "text-muted-foreground"
              }`}
            >
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full border-2 ${
                  isDone
                    ? "border-primary text-primary"
                    : isCurrent
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                }`}
              >
                {isDone ? (
                  <FiCheck className="size-4" aria-hidden="true" />
                ) : isCurrent ? (
                  <FiLoader
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : null}
              </span>
              {getAnalysisStatusMeta(stage).label}
              {isDone ? <span className="sr-only">, done</span> : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
