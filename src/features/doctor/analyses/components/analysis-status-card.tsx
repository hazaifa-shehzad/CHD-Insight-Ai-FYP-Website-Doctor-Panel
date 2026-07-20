import {
  FiActivity,
  FiCheckCircle,
  FiClock,
  FiInfo,
  FiXCircle,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import { AnalysisProgress } from "@/features/analyses/components/analysis-progress";
import type { Analysis } from "@/features/analyses/types/analysis.types";
import { getAnalysisStatusMeta } from "@/features/analyses/utils/analysis-status.utils";

interface AnalysisStatusCardProps {
  analysis: Analysis;
}

const toneStyles = {
  neutral: "border-border bg-card text-muted-foreground",
  info: "border-primary/20 bg-primary/5 text-primary",
  success:
    "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  warning:
    "border-amber-500/20 bg-amber-500/5 text-amber-700 dark:text-amber-300",
  danger:
    "border-destructive/20 bg-destructive/5 text-destructive",
} as const;

const toneIcons: Record<keyof typeof toneStyles, IconType> = {
  neutral: FiInfo,
  info: FiActivity,
  success: FiCheckCircle,
  warning: FiClock,
  danger: FiXCircle,
};

export function AnalysisStatusCard({ analysis }: AnalysisStatusCardProps) {
  const meta = getAnalysisStatusMeta(analysis.status);
  const StatusIcon = toneIcons[meta.tone];

  return (
    <section
      className={`rounded-xl border p-5 shadow-sm sm:p-6 ${toneStyles[meta.tone]}`}
      aria-labelledby="analysis-status-title"
      aria-live="polite"
    >
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-background/80 shadow-sm">
          <StatusIcon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Current status
          </p>
          <h2
            id="analysis-status-title"
            className="mt-1 text-xl font-semibold text-foreground"
          >
            {analysis.currentStep || meta.label}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {analysis.message || meta.description}
          </p>
        </div>
      </div>
      <div className="mt-6">
        <AnalysisProgress progress={analysis.progress} />
      </div>
    </section>
  );
}
