import { HiOutlineClipboardDocumentList } from "react-icons/hi2";

import type { ReportClinicalSummaryData } from "../types/report.types";

interface ReportClinicalSummaryProps {
  data: ReportClinicalSummaryData;
}

export function ReportClinicalSummary({ data }: ReportClinicalSummaryProps) {
  return (
    <section
      aria-labelledby="report-clinical-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineClipboardDocumentList
            aria-hidden="true"
            className="size-5"
          />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Patient inputs</p>
          <h2
            id="report-clinical-title"
            className="text-lg font-semibold text-foreground"
          >
            Clinical summary
          </h2>
        </div>
      </div>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Gestational age
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.gestationalAge}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Maternal age
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.maternalAge}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Fetal heart rate
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.fetalHeartRate}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Family history
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.familyHistory}
          </dd>
        </div>
      </dl>

      <div className="mt-5 rounded-lg border border-border bg-muted/35 p-4">
        <h3 className="text-sm font-semibold text-foreground">
          Relevant notes
        </h3>
        <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
          {data.relevantNotes.map((note) => (
            <li key={note} className="flex gap-2">
              <span
                aria-hidden="true"
                className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
