"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { FiArrowDown, FiArrowUp, FiExternalLink, FiMenu } from "react-icons/fi";

import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import {
  getCasePriorityBadgeClasses,
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import type {
  CaseHistoryItem,
  HistorySortField,
  PredictionResult,
  SortDirection,
} from "@/features/doctor/history/types/history.types";

const RESULT_LABELS: Record<PredictionResult, string> = {
  chd: "CHD",
  non_chd: "Non-CHD",
  not_analysed: "Not analysed",
  in_progress: "In progress",
  analysis_failed: "Analysis failed",
  no_result: "No result",
};

const hasPrediction = ({ predictionResult }: CaseHistoryItem) =>
  predictionResult === "chd" || predictionResult === "non_chd";

interface HistoryColumnOptions {
  sortBy: HistorySortField;
  sortDirection: SortDirection;
  onSort: (field: HistorySortField) => void;
}

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

const formatStudyDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
    new Date(`${value}T00:00:00`),
  );

function SortButton({
  field,
  label,
  sortBy,
  sortDirection,
  onSort,
}: HistoryColumnOptions & { field: HistorySortField; label: string }) {
  const active = sortBy === field;
  const Icon = !active
    ? FiMenu
    : sortDirection === "asc"
      ? FiArrowUp
      : FiArrowDown;
  return (
    <button
      className="inline-flex items-center gap-1.5 font-semibold text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onClick={() => onSort(field)}
      type="button"
    >
      {label}
      <Icon aria-hidden="true" className="size-3.5" />
    </button>
  );
}

export const createHistoryTableColumns = ({
  sortBy,
  sortDirection,
  onSort,
}: HistoryColumnOptions): ColumnDef<CaseHistoryItem>[] => [
  {
    accessorKey: "caseReference",
    header: () => (
      <SortButton
        field="caseReference"
        label="Case"
        onSort={onSort}
        sortBy={sortBy}
        sortDirection={sortDirection}
      />
    ),
    cell: ({ row }) => (
      <div className="min-w-44">
        <Link
          className="font-semibold text-primary hover:underline"
          href={CASE_ROUTES.details(row.original.id)}
        >
          {row.original.caseReference}
        </Link>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {row.original.referringClinician} · {row.original.facility}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Clinical data {row.original.clinicalCompletion}% complete
        </p>
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: () => (
      <SortButton
        field="status"
        label="Status"
        onSort={onSort}
        sortBy={sortBy}
        sortDirection={sortDirection}
      />
    ),
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-1.5">
        <span
          className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
            row.original.status,
          )}`}
        >
          {getCaseStatusLabel(row.original.status)}
        </span>
        <span
          className={`inline-flex rounded-md px-1.5 py-0.5 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
            row.original.priority,
          )}`}
        >
          {row.original.priority}
        </span>
      </div>
    ),
  },
  {
    id: "result",
    header: "AI result",
    cell: ({ row }) => {
      const item = row.original;
      if (!hasPrediction(item)) {
        return (
          <span className="text-muted-foreground">
            {RESULT_LABELS[item.predictionResult]}
          </span>
        );
      }
      return (
        <div>
          <p className="font-semibold text-foreground">
            {RESULT_LABELS[item.predictionResult]}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.modelVersion}
          </p>
        </div>
      );
    },
  },
  {
    id: "dates",
    header: () => (
      <SortButton
        field="updatedAt"
        label="Dates"
        onSort={onSort}
        sortBy={sortBy}
        sortDirection={sortDirection}
      />
    ),
    cell: ({ row }) => (
      <div className="whitespace-nowrap text-muted-foreground">
        <p>Study {formatStudyDate(row.original.studyDate)}</p>
        <p className="mt-0.5 text-xs">
          Updated {formatDate(row.original.updatedAt)}
        </p>
      </div>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => {
      const item = row.original;
      const href =
        // The same analysis that this row's result came from.
        hasPrediction(item) && item.analysisId
          ? getAnalysisResultHref(item.analysisId)
          : CASE_ROUTES.details(item.id);
      return (
        <Link
          aria-label={`Open ${item.caseReference}`}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          href={href}
        >
          <FiExternalLink aria-hidden="true" />
        </Link>
      );
    },
  },
];
