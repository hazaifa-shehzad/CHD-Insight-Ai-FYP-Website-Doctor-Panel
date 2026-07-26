import { LuCircleAlert, LuCircleCheck, LuClock3 } from "react-icons/lu";

interface ClinicalDataSummaryProps {
  progress: number;
  missingCount: number;
  lastSavedAt?: string;
  isDirty?: boolean;
  readOnly?: boolean;
}

export function ClinicalDataSummary({
  progress,
  missingCount,
  lastSavedAt,
  isDirty = false,
  readOnly = false,
}: ClinicalDataSummaryProps) {
  const isComplete = missingCount === 0;

  return (
    <aside
      className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
      aria-label="Clinical form summary"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">
              Clinical data readiness
            </h2>
            <span className="text-sm font-semibold tabular-nums text-primary">
              {progress}%
            </span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Required clinical data completed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-1 text-xs text-muted-foreground sm:min-w-56 sm:border-l sm:border-border sm:pl-5">
          <p className="flex items-center gap-2 font-medium text-foreground">
            {isComplete ? (
              <LuCircleCheck className="size-4 text-primary" aria-hidden="true" />
            ) : (
              <LuCircleAlert className="size-4 text-amber-600" aria-hidden="true" />
            )}
            {isComplete
              ? "All required fields complete"
              : `${missingCount} required field${missingCount === 1 ? "" : "s"} remaining`}
          </p>
          {isDirty && !readOnly ? <span>Unsaved changes</span> : null}
          {!isDirty && lastSavedAt ? (
            <span className="flex items-center gap-2">
              <LuClock3 className="size-3.5" aria-hidden="true" />
              Saved{" "}
              {new Intl.DateTimeFormat("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "UTC",
              }).format(new Date(lastSavedAt))}
            </span>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
