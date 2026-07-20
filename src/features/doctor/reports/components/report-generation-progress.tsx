interface ReportGenerationProgressProps {
  progress: number;
  label?: string;
  compact?: boolean;
}

export function ReportGenerationProgress({
  progress,
  label = "Generating clinical report",
  compact = false,
}: ReportGenerationProgressProps) {
  const safeProgress = Math.min(100, Math.max(0, progress));

  return (
    <div
      className={
        compact
          ? "w-full min-w-40"
          : "rounded-xl border border-border bg-card p-5 shadow-sm"
      }
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="tabular-nums text-muted-foreground">
          {Math.round(safeProgress)}%
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(safeProgress)}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${safeProgress}%` }}
        />
      </div>
      {!compact ? (
        <p className="mt-3 text-sm text-muted-foreground">
          Compiling case data, model output, and explainability evidence.
        </p>
      ) : null}
    </div>
  );
}
