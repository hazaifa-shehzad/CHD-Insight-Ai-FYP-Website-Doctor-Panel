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
    ["Image preprocessing", data.imagePreprocessingVersion || "Not recorded"],
    ["Report version", `v${data.reportVersion}`],
    ["Generated", formatReportDate(data.generatedAt)],
  ];
  return (
    <section
      aria-labelledby="report-model-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <div>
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
    </section>
  );
}
