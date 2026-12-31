import type { ReportClinicalSummaryData } from "../types/report.types";
import { getClinicalNotes, getClinicalSummaryItems } from "../utils/report.utils";

interface ReportClinicalSummaryProps {
  data: ReportClinicalSummaryData;
}

export function ReportClinicalSummary({ data }: ReportClinicalSummaryProps) {
  const items = getClinicalSummaryItems(data.values);
  const notes = getClinicalNotes(data.values);

  return (
    <section
      aria-labelledby="report-clinical-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div>
          <h2
            id="report-clinical-title"
            className="text-lg font-semibold text-foreground"
          >
            Clinical summary
          </h2>
        </div>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm font-semibold text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 rounded-lg border border-border bg-muted/35 p-4">
        <h3 className="text-sm font-semibold text-foreground">
          Relevant history and notes
        </h3>
        <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
          {notes.length ? (
            notes.map((note) => (
              <li key={note} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                />
                <span>{note}</span>
              </li>
            ))
          ) : (
            <li>No relevant notes were recorded in the analysis snapshot.</li>
          )}
        </ul>
      </div>
    </section>
  );
}
