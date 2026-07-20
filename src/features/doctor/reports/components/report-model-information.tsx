import { HiOutlineCpuChip } from "react-icons/hi2";

import type { ReportModelInformationData } from "../types/report.types";
import { formatReportDate } from "../utils/report.utils";

interface ReportModelInformationProps {
  data: ReportModelInformationData;
}

export function ReportModelInformation({ data }: ReportModelInformationProps) {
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
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Model
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.modelName}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Version
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.modelVersion}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Image model
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.imageModel}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Clinical model
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.clinicalModel}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Fusion method
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {data.fusionMethod}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Generated
          </dt>
          <dd className="mt-1 text-sm font-medium text-foreground">
            {formatReportDate(data.generatedAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
