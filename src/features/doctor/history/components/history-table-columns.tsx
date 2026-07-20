"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Link from "next/link";
import { FiArrowDown, FiArrowUp, FiMenu, FiExternalLink } from "react-icons/fi";
import type { CaseHistoryItem, CaseStatus, HistorySortField, SortDirection } from "@/features/doctor/history/types/history.types";

interface HistoryColumnOptions {
  sortBy: HistorySortField;
  sortDirection: SortDirection;
  onSort: (field: HistorySortField) => void;
}

const formatDate = (value: string): string =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const formatConfidence = (value: number | null): string =>
  value === null ? "—" : new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 }).format(value);
const statusLabels: Record<CaseStatus, string> = { draft: "Draft", ready: "Ready", processing: "Processing", completed: "Completed", failed: "Failed" };
const statusClasses: Record<CaseStatus, string> = {
  draft: "border-border bg-muted text-muted-foreground",
  ready: "border-primary/20 bg-primary/10 text-primary",
  processing: "border-primary/20 bg-primary/10 text-primary",
  completed: "border-primary/20 bg-primary/10 text-primary",
  failed: "border-destructive/20 bg-destructive/10 text-destructive",
};

function SortButton({ field, label, sortBy, sortDirection, onSort }: HistoryColumnOptions & { field: HistorySortField; label: string }) {
  const active = sortBy === field;
  const Icon = !active ? FiMenu : sortDirection === "asc" ? FiArrowUp : FiArrowDown;
  return (
    <button type="button" onClick={() => onSort(field)} className="inline-flex items-center gap-1.5 font-semibold text-foreground transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      {label}<Icon className="size-3.5" aria-hidden="true" />
    </button>
  );
}

export const createHistoryTableColumns = ({ sortBy, sortDirection, onSort }: HistoryColumnOptions): ColumnDef<CaseHistoryItem>[] => [
  {
    accessorKey: "caseReference",
    header: () => <SortButton field="caseReference" label="Case" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} />,
    cell: ({ row }) => <div><p className="font-semibold text-foreground">{row.original.caseReference}</p><p className="mt-0.5 text-xs text-muted-foreground">{row.original.gestationalAgeWeeks} weeks gestation</p></div>,
  },
  {
    accessorKey: "status",
    header: () => <SortButton field="status" label="Status" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} />,
    cell: ({ row }) => <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClasses[row.original.status]}`}>{statusLabels[row.original.status]}</span>,
  },
  {
    id: "result",
    header: "AI result",
    cell: ({ row }) => {
      const item = row.original;
      if (item.predictionResult === "pending") return <span className="text-muted-foreground">Pending</span>;
      return <div><p className="font-semibold text-foreground">{item.predictionResult === "chd" ? "CHD" : "Non-CHD"}</p>{item.predictedChdType ? <p className="mt-0.5 max-w-56 truncate text-xs text-muted-foreground" title={item.predictedChdType}>{item.predictedChdType}</p> : null}</div>;
    },
  },
  {
    accessorKey: "confidence",
    header: () => <SortButton field="confidence" label="Confidence" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} />,
    cell: ({ row }) => <span className="tabular-nums text-foreground">{formatConfidence(row.original.confidence)}</span>,
  },
  {
    accessorKey: "updatedAt",
    header: () => <SortButton field="updatedAt" label="Last updated" sortBy={sortBy} sortDirection={sortDirection} onSort={onSort} />,
    cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(row.original.updatedAt)}</span>,
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => {
      const item = row.original;
      const href = item.status === "completed" ? `/doctor/cases/${item.id}/result` : `/doctor/cases/${item.id}`;
      return <Link href={href} className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`Open ${item.caseReference}`}><FiExternalLink aria-hidden="true" /></Link>;
    },
  },
];
