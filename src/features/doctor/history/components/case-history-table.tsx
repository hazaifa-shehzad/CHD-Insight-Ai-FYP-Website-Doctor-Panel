"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { FiChevronLeft, FiChevronRight, FiInbox } from "react-icons/fi";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { createHistoryTableColumns } from "@/features/doctor/history/components/history-table-columns";
import type {
  CaseHistoryResponse,
  HistorySortField,
  SortDirection,
} from "@/features/doctor/history/types/history.types";
import { HISTORY_PAGE_SIZES } from "@/features/doctor/history/utils/history-query.utils";

interface CaseHistoryTableProps {
  data: CaseHistoryResponse;
  sortBy: HistorySortField;
  sortDirection: SortDirection;
  onSort: (field: HistorySortField) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  isFetching?: boolean;
  /** False when the doctor has no cases at all. */
  filtered: boolean;
}

const COLUMN_SORT: Record<string, HistorySortField> = {
  caseReference: "caseReference",
  status: "status",
  dates: "updatedAt",
};

export function CaseHistoryTable({
  data,
  sortBy,
  sortDirection,
  onSort,
  onPageChange,
  onPageSizeChange,
  isFetching = false,
  filtered,
}: CaseHistoryTableProps) {
  const table = useReactTable({
    data: data.items,
    columns: createHistoryTableColumns({ sortBy, sortDirection, onSort }),
    getCoreRowModel: getCoreRowModel(),
  });
  if (data.items.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <FiInbox
          className="mx-auto size-8 text-muted-foreground"
          aria-hidden="true"
        />
        <h2 className="mt-3 font-semibold text-foreground">
          {filtered ? "No cases match these filters." : "No cases yet."}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {filtered
            ? "Change the search or the filters, or reset them."
            : "A case appears here as soon as you create it."}
        </p>
        {filtered ? null : (
          <Link
            href={CASE_ROUTES.new}
            className={`mt-5 ${buttonStyles.primary}`}
          >
            New case
          </Link>
        )}
      </section>
    );
  }
  const firstItem = (data.page - 1) * data.pageSize + 1;
  const lastItem = Math.min(data.page * data.pageSize, data.totalItems);
  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      aria-busy={isFetching}
    >
      <div
        className="relative overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
        role="region"
        aria-label="Case history table"
        tabIndex={0}
      >
        <table className="w-full min-w-[860px] border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/50">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      COLUMN_SORT[header.id] === sortBy
                        ? sortDirection === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className="px-4 py-3.5 text-sm font-semibold text-muted-foreground"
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
          <tbody className={isFetching ? "opacity-60" : undefined}>
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className="border-b border-border/70 transition-colors last:border-0 hover:bg-muted/40"
              >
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
          Showing{" "}
          <span className="font-semibold text-foreground">
            {firstItem} to {lastItem}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-foreground">
            {data.totalItems}
          </span>{" "}
          cases
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="mr-2 inline-flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              value={data.pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              className="h-9 rounded-lg border border-input bg-background px-2 text-sm text-foreground outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            >
              {HISTORY_PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => onPageChange(data.page - 1)}
            disabled={data.page <= 1 || isFetching}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiChevronLeft aria-hidden="true" /> Previous
          </button>
          <span className="min-w-24 text-center text-sm text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            onClick={() => onPageChange(data.page + 1)}
            disabled={data.page >= data.totalPages || isFetching}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next <FiChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
