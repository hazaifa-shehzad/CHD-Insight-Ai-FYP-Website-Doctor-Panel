import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import { formatSavedField } from "@/features/clinical-data/utils/clinical-display.utils";
import type { ReportClinicalSummaryData } from "../types/report.types";

interface ReportClinicalSummaryProps {
  data: ReportClinicalSummaryData;
}

/** The saved inputs of the analysis, never the case as it is now. */
export function ReportClinicalSummary({ data }: ReportClinicalSummaryProps) {
  const recorded = CLINICAL_FIELD_SCHEMA.filter(
    ({ key }) => formatSavedField(data.values, key) !== "Not recorded",
  );

  return (
    <section
      aria-labelledby="report-clinical-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <h2
        id="report-clinical-title"
        className="text-lg font-semibold text-foreground"
      >
        Clinical data used
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        Saved when the analysis was requested. Units and category meanings are
        not fully verified.
      </p>
      {recorded.length ? (
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {recorded.map(({ key, label }) => (
            <div key={key} className="min-w-0">
              <dt className="text-sm font-semibold text-muted-foreground">
                {label}
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground wrap-anywhere">
                {formatSavedField(data.values, key)}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-5 text-sm text-muted-foreground">
          No clinical values were recorded.
        </p>
      )}
    </section>
  );
}
