import { HiOutlineSparkles } from "react-icons/hi2";

import type { ReportExplainabilitySummaryData } from "../types/report.types";

interface ReportExplainabilitySummaryProps {
  data: ReportExplainabilitySummaryData;
}

export function ReportExplainabilitySummary({
  data,
}: ReportExplainabilitySummaryProps) {
  return (
    <section
      aria-labelledby="report-explainability-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineSparkles aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Reasoning overview</p>
          <h2
            id="report-explainability-title"
            className="text-lg font-semibold text-foreground"
          >
            Explainability summary
          </h2>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        {data.narrative}
      </p>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-border bg-muted/35 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Primary image region
          </dt>
          <dd className="mt-2 text-sm font-medium text-foreground">
            {data.primaryImageRegion}
          </dd>
        </div>
        <div className="rounded-lg border border-border bg-muted/35 p-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Primary clinical feature
          </dt>
          <dd className="mt-2 text-sm font-medium text-foreground">
            {data.primaryClinicalFeature}
          </dd>
        </div>
      </dl>
    </section>
  );
}
