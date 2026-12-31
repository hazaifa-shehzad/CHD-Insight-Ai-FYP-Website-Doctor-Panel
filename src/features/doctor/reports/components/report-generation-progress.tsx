interface ReportGenerationProgressProps {
  label?: string;
  compact?: boolean;
}

export function ReportGenerationProgress({
  label = "Generating clinical report",
  compact = false,
}: ReportGenerationProgressProps) {
  return (
    <div
      className={
        compact
          ? "w-full min-w-40"
          : "rounded-xl border border-border bg-card p-5 shadow-sm"
      }
      aria-live="polite"
    >
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
      >
        <div
          className="h-full animate-pulse rounded-full bg-primary motion-reduce:animate-none"
        />
      </div>
      {!compact ? (
        <p className="mt-3 text-sm text-muted-foreground">
          The server is preparing the report.
        </p>
      ) : null}
    </div>
  );
}
