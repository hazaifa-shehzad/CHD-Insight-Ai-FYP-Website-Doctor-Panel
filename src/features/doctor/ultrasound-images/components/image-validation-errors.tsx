import { LuCircleAlert, LuX } from "react-icons/lu";
import type { UltrasoundImageValidationError } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface ImageValidationErrorsProps {
  errors: UltrasoundImageValidationError[];
  onDismiss?: () => void;
}

export function ImageValidationErrors({
  errors,
  onDismiss,
}: ImageValidationErrorsProps) {
  if (errors.length === 0) {
    return null;
  }

  return (
    <div
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
      role="alert"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <LuCircleAlert
            className="mt-0.5 size-5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              {errors.length === 1
                ? "One image needs attention"
                : `${errors.length} image issues found`}
            </p>
            <ul className="mt-2 space-y-1.5 text-sm leading-5 text-muted-foreground">
              {errors.map((error, index) => (
                <li key={`${error.code}-${error.fileName ?? "file"}-${index}`}>
                  {error.fileName ? (
                    <span className="font-medium text-foreground">
                      {error.fileName}:{" "}
                    </span>
                  ) : null}
                  {error.message}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            aria-label="Dismiss validation errors"
          >
            <LuX className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
