import type { ReportCaseSummary as ReportCaseSummaryData } from "../types/report.types";
import { formatReportDate, formatReportStudyDate } from "../utils/report.utils";

export function ReportCaseSummary({ data }: { data: ReportCaseSummaryData }) {
  const items = [
    ["Case reference", data.caseReference],
    ["Analysis ID", data.analysisId],
    ["Analysis version", `v${data.analysisVersion}`],
    ["Analysis completed", formatReportDate(data.analysisCompletedAt)],
    ["Study date", formatReportStudyDate(data.studyDate)],
    ["Responsible doctor", data.authorizedDoctor],
    ["Referring clinician", data.referringClinician],
    ["Facility", data.facility],
  ];
  return (
    <section
      aria-labelledby="report-case-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div>
          <h2
            id="report-case-title"
            className="text-lg font-semibold text-foreground"
          >
            Case summary
          </h2>
        </div>
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {items.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm font-semibold text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground wrap-anywhere">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted-foreground">
        The doctor&apos;s name shown here is the current account name. The PDF
        keeps the name from the day it was made.
      </p>
    </section>
  );
}
