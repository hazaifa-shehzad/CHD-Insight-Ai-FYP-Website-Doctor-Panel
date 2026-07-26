import { HiOutlineCpuChip } from "react-icons/hi2";
import type { ReportModelInformationData } from "../types/report.types";
import { formatReportDate } from "../utils/report.utils";

export function ReportModelInformation({
  data,
}: {
  data: ReportModelInformationData;
}) {
  const items = [
    ["Model", data.modelName],
    ["Model version", data.modelVersion],
    ["Clinical preprocessing", data.clinicalPreprocessingVersion],
    ["Image preprocessing", data.imagePreprocessingVersion ?? "Not available"],
    ["Report version", `v${data.reportVersion}`],
    ["Generated", formatReportDate(data.generatedAt)],
  ];
  return (
    <section
      aria-labelledby="report-model-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineCpuChip aria-hidden="true" className="size-5" />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">
            Technical traceability
          </p>
          <h2
            id="report-model-title"
            className="text-lg font-semibold text-foreground"
          >
            Model information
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
