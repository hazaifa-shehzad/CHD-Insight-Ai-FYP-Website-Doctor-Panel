import { clampAnalysisProgress } from "../utils/calculate-analysis-progress";
interface AnalysisProgressProps {
  progress: number;
  label?: string;
}

export function AnalysisProgress({
  progress,
  label = "Analysis progress",
}: AnalysisProgressProps) {
  const safeProgress = clampAnalysisProgress(progress);

  return (
    <div className="space-y-2" aria-label={label}>
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {safeProgress}%
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeProgress}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${safeProgress}%` }}
        />
      </div>
    </div>
  );
}
