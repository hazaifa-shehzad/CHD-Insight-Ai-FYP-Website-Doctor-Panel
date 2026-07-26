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
      className="rounded-lg border border-amber-500/40 bg-amber-50 p-4 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100"
      role="alert"
    >
      <div className="flex items-start gap-3">
        <LuCircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold">
            Check the required fields
          </p>
          <p className="mt-1 text-sm leading-6 opacity-90">
            Complete {visibleFields.join(", ")}
            {remainingCount > 0
              ? ` and ${remainingCount} more field${remainingCount === 1 ? "" : "s"}`
              : ""}{" "}
            before continuing to uploads.
          </p>
        </div>
      </div>
    </div>
  );
}
