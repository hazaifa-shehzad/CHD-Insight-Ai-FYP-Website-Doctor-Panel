"use client";

import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import Link from "next/link";
import { useMemo } from "react";
import {
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiChevronUp,
  HiOutlineFolderOpen,
} from "react-icons/hi2";

import {
  CaseRowActions,
  createCaseTableColumns,
} from "@/features/cases/components/case-table-columns";
import {
  CASE_PAGE_SIZE_OPTIONS,
  CASE_ROUTES,
} from "@/features/cases/constants/case.constants";
import type {
  CaseSortField,
  ClinicalCase,
  SortDirection,
} from "@/features/cases/types/case.types";
import {
  getCaseResultRange,
  isCaseSortField,
} from "@/features/cases/utils/case-query.utils";
import {
  getCasePriorityBadgeClasses,
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface CasesTableProps {
  data: ClinicalCase[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  sortBy: CaseSortField;
  sortDirection: SortDirection;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onSortChange: (sortBy: CaseSortField, direction: SortDirection) => void;
  onPreview: (clinicalCase: ClinicalCase) => void;
  onArchive: (clinicalCase: ClinicalCase) => void;
  onDeleteDraft: (clinicalCase: ClinicalCase) => void;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function CasesTable({
  data,
  total,
  page,
  pageSize,
  totalPages,
  sortBy,
  sortDirection,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  onPreview,
  onArchive,
  onDeleteDraft,
}: CasesTableProps) {
  const actions = useMemo(
    () => ({ onPreview, onArchive, onDeleteDraft }),
    [onArchive, onDeleteDraft, onPreview],
  );
  const columns = useMemo(() => createCaseTableColumns(actions), [actions]);
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
    pageCount: totalPages,
    state: {
      pagination: { pageIndex: page - 1, pageSize },
      sorting: [{ id: sortBy, desc: sortDirection === "desc" }],
    },
  });
  const range = getCaseResultRange(page, pageSize, total);

  const handleSort = (columnId: string) => {
    if (!isCaseSortField(columnId)) {
      return;
    }
    const nextDirection =
      sortBy === columnId && sortDirection === "asc" ? "desc" : "asc";
    onSortChange(columnId, nextDirection);
  };

  if (data.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-border bg-card px-5 py-14 text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <HiOutlineFolderOpen aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-foreground">
          No cases found
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">
          No clinical cases match the current search and filters. Adjust the
          filters or create a new case.
        </p>
        <Link
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          href={CASE_ROUTES.new}
        >
          Create new case
        </Link>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sortable = header.column.getCanSort();
                  const active = sortBy === header.column.id;
                  return (
                    <th
                      className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                      key={header.id}
                      scope="col"
                    >
                      {header.isPlaceholder ? null : sortable ? (
                        <button
                          className="inline-flex items-center gap-1 rounded text-left transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          onClick={() => handleSort(header.column.id)}
                          type="button"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {active ? (
                            sortDirection === "asc" ? (
                              <HiChevronUp
                                aria-hidden="true"
                                className="size-4"
                              />
                            ) : (
                              <HiChevronDown
                                aria-hidden="true"
                                className="size-4"
                              />
                            )
                          ) : null}
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border">
            {table.getRowModel().rows.map((row) => (
              <tr className="transition hover:bg-muted/30" key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td className="px-5 py-4 align-middle" key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-border md:hidden">
        {data.map((clinicalCase) => (
          <article className="p-4" key={clinicalCase.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  href={CASE_ROUTES.details(clinicalCase.id)}
                >
                  {clinicalCase.caseNumber}
                </Link>
                <h2 className="mt-1 truncate font-semibold text-foreground">
                  {clinicalCase.patientIdentifier}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {clinicalCase.patientIdentifier} ·{" "}
                  {clinicalCase.gestationalAgeWeeks} weeks
                </p>
              </div>
              <CaseRowActions {...actions} clinicalCase={clinicalCase} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span
                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
                  clinicalCase.status,
                )}`}
              >
                {getCaseStatusLabel(clinicalCase.status)}
              </span>
              <span
                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
                  clinicalCase.priority,
                )}`}
              >
                {clinicalCase.priority}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Study date</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {formatDate(clinicalCase.studyDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Clinician</dt>
                <dd className="mt-0.5 truncate font-medium text-foreground">
                  {clinicalCase.referringClinician}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      <footer className="flex flex-col gap-3 border-t border-border bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-sm text-muted-foreground">
          Showing{" "}
          <span className="font-medium text-foreground">{range.start}</span> to{" "}
          <span className="font-medium text-foreground">{range.end}</span> of{" "}
          <span className="font-medium text-foreground">{total}</span> cases
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Rows
            <select
              aria-label="Cases per page"
              className="h-9 rounded-lg border border-border bg-background px-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
              value={pageSize}
            >
              {CASE_PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <button
            aria-label="Previous page"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            type="button"
          >
            <HiChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <span className="min-w-20 text-center text-sm font-medium text-foreground">
            {page} / {totalPages}
          </span>
          <button
            aria-label="Next page"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-40"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            type="button"
          >
            <HiChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </footer>
    </section>
  );
}
