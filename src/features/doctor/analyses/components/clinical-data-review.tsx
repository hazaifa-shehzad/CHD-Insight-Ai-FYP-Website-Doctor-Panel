import Link from "next/link";
import { FiCheckCircle, FiEdit3, FiFileText } from "react-icons/fi";
import type { ClinicalReviewSummary } from "@/features/analyses/types/analysis.types";

interface ClinicalDataReviewProps {
  clinical: ClinicalReviewSummary;
  editHref?: string;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ClinicalDataReview({
  clinical,
  editHref,
}: ClinicalDataReviewProps) {
  const isComplete = clinical.completedFields >= clinical.requiredFields;

  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="clinical-review-title"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiFileText className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="clinical-review-title"
              className="text-lg font-semibold text-foreground"
            >
              Clinical data review
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>
                {clinical.completedFields} of {clinical.requiredFields} required
                fields complete
              </span>
              {isComplete ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  <FiCheckCircle className="size-4" aria-hidden="true" />
                  Ready
                </span>
              ) : null}
            </div>
          </div>
        </div>
        {editHref ? (
          <Link
            href={editHref}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground shadow-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <FiEdit3 className="size-4" aria-hidden="true" />
            Edit clinical data
          </Link>
        ) : null}
      </div>

      {clinical.fields.length > 0 ? (
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clinical.fields.map((field) => (
            <div
              key={field.id}
              className="rounded-xl border border-border/80 bg-muted/35 p-4"
            >
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {field.label}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold text-foreground">
                {field.value}
                {field.unit ? (
                  <span className="ml-1 font-normal text-muted-foreground">
                    {field.unit}
                  </span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
          No clinical review fields were returned.
        </p>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        Last updated {formatDate(clinical.lastUpdatedAt)}
      </p>
    </section>
  );
}
