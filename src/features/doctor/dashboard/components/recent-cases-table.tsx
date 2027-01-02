"use client";

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";
import Link from "next/link";
import { type ChangeEvent, useMemo, useState } from "react";
import {
  FiArrowDown,
  FiArrowUp,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiSearch,
} from "react-icons/fi";

import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";
import type {
  CasePrediction,
  CaseStatus,
  RecentCase,
} from "@/features/doctor/dashboard/types/dashboard.types";
import {
  formatCaseStatusLabel,
  formatCaseScore,
  formatPregnancyWeek,
  formatDateTime,
  formatPredictionLabel,
} from "@/features/doctor/dashboard/utils/dashboard.utils";

interface RecentCasesTableProps {
  cases: RecentCase[];
  onCaseSelect: (caseId: string) => void;
  onViewAll: () => void;
}

const columnHelper = createColumnHelper<RecentCase>();

const predictionClasses: Record<CasePrediction, string> = {
  chd: "bg-primary",
  "non-chd": "bg-[var(--chart-other)]",
  pending: "ring-2 ring-inset ring-[var(--chart-other)]",
};

const statusClasses: Record<CaseStatus, string> = {
  completed: "text-foreground",
  ready_for_analysis: "text-primary-strong",
  processing: "text-primary-strong",
  draft: "text-muted-foreground",
  failed: "text-destructive",
  archived: "text-muted-foreground",
};

function PredictionBadge({ prediction }: { prediction: CasePrediction }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-card-foreground">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${predictionClasses[prediction]}`}
      />
      {formatPredictionLabel(prediction)}
    </span>
  );
}

/** Opens the analysis that this prediction belongs to, not just the newest one. */
function PredictionLink({ item }: { item: RecentCase }) {
  const badge = <PredictionBadge prediction={item.prediction} />;
  return item.analysisId ? (
    <Link
      href={getAnalysisResultHref(item.analysisId)}
      aria-label={`${formatPredictionLabel(item.prediction)}: open the result of ${item.caseReference}`}
      className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {badge}
    </Link>
  ) : (
    badge
  );
}

function StatusLabel({ status }: { status: CaseStatus }) {
  return (
    <span className={`text-sm ${statusClasses[status]}`}>
      {formatCaseStatusLabel(status)}
    </span>
  );
}

export function RecentCasesTable({
  cases,
  onCaseSelect,
  onViewAll,
}: RecentCasesTableProps) {
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([
    { id: "submittedAt", desc: true },
  ]);

  const filteredCases = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return cases;
    }

    return cases.filter((item) =>
      [item.caseReference, formatPredictionLabel(item.prediction)]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [cases, search]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("caseReference", {
        header: "Case reference",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-card-foreground">
              {row.original.caseReference}
            </p>
          </div>
        ),
      }),
      columnHelper.accessor("gestationalAgeWeeks", {
        header: "Gestational age",
        cell: ({ getValue }) => formatPregnancyWeek(getValue()),
      }),
      columnHelper.accessor("prediction", {
        header: "Prediction",
        cell: ({ row }) => <PredictionLink item={row.original} />,
      }),
      columnHelper.accessor("predictionScore", {
        header: "Model score",
        cell: ({ row }) => (
          <span className="font-medium text-card-foreground">
            {formatCaseScore(row.original)}
          </span>
        ),
      }),
      columnHelper.accessor("status", {
        header: "Status",
        cell: ({ getValue }) => <StatusLabel status={getValue()} />,
      }),
      columnHelper.accessor("submittedAt", {
        header: "Created",
        cell: ({ getValue }) => formatDateTime(getValue()),
      }),
      columnHelper.display({
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => onCaseSelect(row.original.id)}
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Open case ${row.original.caseReference}`}
          >
            <FiExternalLink aria-hidden="true" className="size-4" />
          </button>
        ),
      }),
    ],
    [onCaseSelect],
  );

  const table = useReactTable({
    data: filteredCases,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 6,
      },
    },
  });

  const pageRows = table.getRowModel().rows;
  const activeSort = sorting[0] ?? { id: "submittedAt", desc: true };
  const sortValue = `${activeSort.id}:${activeSort.desc ? "desc" : "asc"}`;

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    table.setPageIndex(0);
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const [id, direction] = event.target.value.split(":");
    setSorting([{ id, desc: direction === "desc" }]);
    table.setPageIndex(0);
  };

  return (
    <section
      className="overflow-hidden rounded-xl border border-border bg-card"
      aria-labelledby="recent-cases-heading"
    >
      <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            id="recent-cases-heading"
            className="text-lg font-semibold text-card-foreground"
          >
            Recent cases
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            The newest cases of this period, up to five.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 sm:w-64">
            <span className="sr-only">Search recent cases</span>
            <FiSearch
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search case reference or result"
              className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </label>
          <label className="relative block sm:w-48 md:hidden">
            <span className="sr-only">Sort recent cases</span>
            <select
              value={sortValue}
              onChange={handleSortChange}
              className="h-10 w-full appearance-none rounded-lg border border-border bg-background py-2 pl-3 pr-9 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="submittedAt:desc">Newest first</option>
              <option value="submittedAt:asc">Oldest first</option>
              <option value="caseReference:asc">Case reference A to Z</option>
              <option value="caseReference:desc">Case reference Z to A</option>
            </select>
            <FiChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </label>
          <button
            type="button"
            onClick={onViewAll}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-card-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            View all cases
          </button>
        </div>
      </div>

      {pageRows.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="font-medium text-card-foreground">No cases found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {cases.length === 0
              ? "No cases were created in this period."
              : "Try a different case reference or prediction."}
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead className="border-y border-border text-sm text-muted-foreground">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-5 py-3 font-medium">
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                            {header.column.getIsSorted() === "asc" ? (
                              <FiArrowUp
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            ) : header.column.getIsSorted() === "desc" ? (
                              <FiArrowDown
                                aria-hidden="true"
                                className="size-3.5"
                              />
                            ) : null}
                          </button>
                        ) : (
                          flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )
                        )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-border">
                {pageRows.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-muted/35"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        className="whitespace-nowrap px-5 py-3 tabular-nums text-card-foreground"
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {pageRows.map((row) => {
              const item = row.original;

              return (
                <article key={item.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-card-foreground wrap-anywhere">
                        {item.caseReference}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Gestational age:{" "}
                        {formatPregnancyWeek(item.gestationalAgeWeeks)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCaseSelect(item.id)}
                      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Open case ${item.caseReference}`}
                    >
                      <FiExternalLink aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <PredictionLink item={item} />
                    <StatusLabel status={item.status} />
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Model score</dt>
                      <dd className="mt-1 font-semibold text-card-foreground">
                        {formatCaseScore(item)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Created</dt>
                      <dd className="mt-1 font-semibold text-card-foreground">
                        {formatDateTime(item.submittedAt)}
                      </dd>
                    </div>
                  </dl>
                </article>
              );
            })}
          </div>
        </>
      )}

      <div className="flex flex-col gap-3 border-t border-border px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          Showing {pageRows.length} of {cases.length} recent cases
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-card-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Previous page"
          >
            <FiChevronLeft aria-hidden="true" className="size-4" />
          </button>
          <span className="min-w-24 text-center text-xs font-medium text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {Math.max(1, table.getPageCount())}
          </span>
          <button
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-card-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Next page"
          >
            <FiChevronRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
