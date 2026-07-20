import type { ColumnDef } from "@tanstack/react-table";
import { HiChevronRight } from "react-icons/hi2";

import type { ReportListItem } from "../types/report.types";
import {
  formatReportDate,
  formatReportProbability,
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
    accessorKey: "caseId",
    header: "Case",
    cell: ({ row }) => (
      <div>
        <p className="font-medium text-foreground">{row.original.caseId}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {row.original.patientReference}
        </p>
      </div>
    ),
  },
  {
    accessorKey: "predictionLabel",
    header: "Model result",
    cell: ({ row }) => (
      <div className="max-w-[280px]">
        <p className="truncate font-medium text-foreground">
          {row.original.predictionLabel}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatReportProbability(row.original.probability)} probability
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <span
        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getReportStatusClassName(row.original.status)}`}
      >
        {getReportStatusLabel(row.original.status)}
      </span>
    ),
  },
  {
    accessorKey: "generatedAt",
    header: "Generated",
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-muted-foreground">
        {formatReportDate(row.original.generatedAt)}
      </span>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableSorting: false,
    cell: ({ row }) => (
      <div className="flex items-center justify-end gap-2">
        {row.original.status === "ready" ? (
          <DownloadReportButton reportId={row.original.id} compact />
        ) : null}
        <button
          type="button"
          onClick={() => onView(row.original.id)}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`View report for ${row.original.caseId}`}
        >
          View
          <HiChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    ),
  },
];
