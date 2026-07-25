import { HiOutlineIdentification } from "react-icons/hi2";

import type { ReportCaseSummary as ReportCaseSummaryData } from "../types/report.types";
import { formatReportDate } from "../utils/report.utils";

interface ReportCaseSummaryProps {
  data: ReportCaseSummaryData;
}

export function ReportCaseSummary({ data }: ReportCaseSummaryProps) {
  const items = [
    ["Case ID", data.caseId],
    ["Case reference", data.caseReference],
    ["Analysis ID", data.analysisId],
    ["Analysis date", data.analysisDate],
    ["Doctor", data.doctorInformation],
    ["Study date", formatReportDate(data.studyDate)],
    ["Ultrasound view", data.ultrasoundView],
    ["Referring clinician", data.referringClinician],
    ["Facility", data.facility],
  ];

  return (
    <section
      aria-labelledby="report-case-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineIdentification aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Case context</p>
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
          <div key={label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
