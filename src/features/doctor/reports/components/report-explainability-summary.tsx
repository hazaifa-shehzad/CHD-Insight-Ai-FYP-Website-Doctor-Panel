import type { ReportExplainabilitySummaryData } from "../types/report.types";

export function ReportExplainabilitySummary({
  data,
}: {
  data: ReportExplainabilitySummaryData;
}) {
  const narrative = data.narrative?.trim();
  if (!narrative) return null;
  return (
    <section
      aria-labelledby="report-explainability-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div>
          <h2
            id="report-explainability-title"
            className="text-lg font-semibold text-foreground"
          >
            Explainability summary
          </h2>
        </div>
      </div>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        {narrative}
      </p>
    </section>
  );
}
