"use client";

import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import {
  HiChevronLeft,
  HiChevronRight,
  HiOutlineDocumentText,
} from "react-icons/hi2";

import type { ReportListItem } from "../types/report.types";
import { getReportColumns } from "./reports-table-columns";

interface ReportsTableProps {
  reports: ReportListItem[];
  onView: (reportId: string) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function ReportsTable({
  reports,
  onView,
  page,
  totalPages,
  onPageChange,
}: ReportsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const columns = useMemo(() => getReportColumns({ onView }), [onView]);
  const table = useReactTable({
    data: reports,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  if (reports.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <HiOutlineDocumentText
          aria-hidden="true"
          className="mx-auto size-9 text-muted-foreground"
        />
        <h2 className="mt-4 font-semibold text-foreground">
          No reports generated yet.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Complete a case analysis and generate its report from the result page.
        </p>
        <a
          href="/doctor/history"
          className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          Open case history
        </a>
      </div>
    );
  }

  return (
    <section
      aria-label="Clinical reports"
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/55 text-xs uppercase tracking-wide text-muted-foreground">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className="px-4 py-3 font-semibold"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="transition-colors hover:bg-muted/35">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-4 align-middle">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            <HiChevronLeft aria-hidden="true" className="size-4" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-border px-3 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none"
          >
            Next
            <HiChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
