interface ClinicalDataSummaryProps {
  progress: number;
  missingCount: number;
  hasValues: boolean;
  lastSavedAt?: string;
  isDirty?: boolean;
  readOnly?: boolean;
}

/** How far the required fields are, and whether the work is saved. */
export function ClinicalDataSummary({
  progress,
  missingCount,
  hasValues,
  lastSavedAt,
  isDirty = false,
  readOnly = false,
}: ClinicalDataSummaryProps) {
  return (
    <div>
      <p className="font-semibold text-foreground">
        {missingCount === 0
          ? "All required fields complete"
          : `${missingCount} required field${missingCount === 1 ? "" : "s"} left`}
      </p>
      <div
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-muted"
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
      <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
        {isDirty && !readOnly && (hasValues || lastSavedAt)
          ? "Unsaved changes"
          : lastSavedAt
            ? `Saved ${new Intl.DateTimeFormat("en-GB", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(lastSavedAt))}`
            : "Nothing entered yet"}
      </p>
    </div>
  );
}
