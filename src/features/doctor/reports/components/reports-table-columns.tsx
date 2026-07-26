import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { HiChevronRight } from "react-icons/hi2";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import type { ReportListItem } from "../types/report.types";
import {
  formatReportDate,
  getReportStatusClassName,
  getReportStatusLabel,
} from "../utils/report.utils";
import { DownloadReportButton } from "./download-report-button";

interface ReportColumnActions {
  onView: (reportId: string) => void;
}

export const getReportColumns = ({
  onView,
}: ReportColumnActions): ColumnDef<ReportListItem>[] => [
  {
    accessorKey: "reportId",
    header: "Report",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.reportId}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Link
            className="font-semibold text-primary hover:underline"
            href={CASE_ROUTES.details(row.original.caseId)}
          >
            {row.original.caseReference}
          </Link>
          <span>· v{row.original.reportVersion}</span>
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getCaseStatusBadgeClasses(
              row.original.caseStatus,
            )}`}
          >
            {getCaseStatusLabel(row.original.caseStatus)}
          </span>
        </div>
      </div>
    ),
  },
  {
    accessorKey: "result",
    header: "Model result",
    cell: ({ row }) => (
      <div className="max-w-[280px]">
        <p className="truncate font-medium text-foreground">
          {row.original.result === "NON_CHD" ? "Non-CHD" : "CHD"}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {row.original.analysisId} · analysis v{row.original.analysisVersion}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Report status",
    cell: ({ row }) => (
      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getReportStatusClassName(
          row.original.status,
        )}`}
      >
        {getReportStatusLabel(row.original.status)}
      </span>
    ),
  },
  {
    accessorKey: "generatedAt",
    header: "Generated",
    cell: ({ row }) => (
      <div className="whitespace-nowrap text-muted-foreground">
        <p>{formatReportDate(row.original.generatedAt)}</p>
        <p className="mt-0.5 text-xs">
          {row.original.generatedBy} · {row.original.modelVersion}
        </p>
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-2">
        {row.original.status === "GENERATED" ? (
          <DownloadReportButton compact reportId={row.original.id} />
        ) : null}
        <button
          aria-label={`Preview ${row.original.reportId}`}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => onView(row.original.id)}
          type="button"
        >
          Preview
          <HiChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    ),
  },
];
