import { HiOutlineSparkles } from "react-icons/hi2";
import type { ReportExplainabilitySummaryData } from "../types/report.types";

export function ReportExplainabilitySummary({
  data,
}: {
  data: ReportExplainabilitySummaryData;
}) {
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
        {data.narrative ??
          "No explainability summary was returned for this analysis."}
      </p>
    </section>
  );
}
