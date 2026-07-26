import { HiArrowLeft } from "react-icons/hi2";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

import type { Report } from "../types/report.types";
import {
  formatReportDate,
  getReportStatusClassName,
  getReportStatusLabel,
} from "../utils/report.utils";
import { DownloadReportButton } from "./download-report-button";
import { RegenerateReportDialog } from "./regenerate-report-dialog";

interface ReportHeaderProps {
  report: Report;
  onBack: () => void;
}

export function ReportHeader({ report, onBack }: ReportHeaderProps) {
  return (
    <header className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <HiArrowLeft aria-hidden="true" className="size-4" />
        Back to reports
      </button>

      <div className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getReportStatusClassName(report.status)}`}
            >
              {getReportStatusLabel(report.status)}
            </span>
            <span className="text-sm text-muted-foreground">
              Generated {formatReportDate(report.generatedAt)}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Decision-support report · {report.caseReference}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <span className="mr-2">Case reference {report.caseReference}</span>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
                report.caseStatus,
              )}`}
            >
              {getCaseStatusLabel(report.caseStatus)}
            </span>
          </p>
          {report.isDemonstration ? (
            <p className="mt-2 text-sm font-medium text-amber-700 dark:text-amber-300">
              Demonstration report
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {report.status === "GENERATED" ? (
            <>
              <RegenerateReportDialog reportId={report.id} />
              <DownloadReportButton reportId={report.id} />
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
