import { LuCircleAlert } from "react-icons/lu";

interface MissingFieldsAlertProps {
  missingFieldLabels: string[];
}

export function MissingFieldsAlert({
  missingFieldLabels,
}: MissingFieldsAlertProps) {
  if (missingFieldLabels.length === 0) {
    return null;
  }

  const visibleFields = missingFieldLabels.slice(0, 4);
  const remainingCount = missingFieldLabels.length - visibleFields.length;

  return (
    <div
      className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-amber-950 dark:text-amber-100"
      role="status"
    >
      <div className="flex items-start gap-3">
        <LuCircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">
            Required information is still missing
          </p>
          <p className="mt-1 text-sm leading-6 opacity-90">
            Complete {visibleFields.join(", ")}
            {remainingCount > 0
              ? ` and ${remainingCount} more field${remainingCount === 1 ? "" : "s"}`
              : ""}{" "}
            before marking the clinical record complete.
          </p>
        </div>
      </div>
    </div>
  );
}
