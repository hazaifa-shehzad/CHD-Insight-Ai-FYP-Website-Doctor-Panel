"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { HiArrowPath } from "react-icons/hi2";

import { DEFAULT_REPORT_FILTERS } from "../constants/report.constants";
import { useReports } from "../hooks/use-reports";
import type { ReportFilters as ReportFiltersValue } from "../types/report.types";
import { readReportFilters, writeReportFilters } from "../utils/report.utils";
import { ReportFilters } from "./report-filters";
import { ReportsEmpty } from "./reports-empty";
import { ReportsSkeleton } from "./reports-skeleton";
import { ReportsTable } from "./reports-table";

/** The address holds the filters, so refresh, back and shared links show the same list. */
export function ReportsScreen({ caseId }: { caseId?: string }) {
  const prefersReducedMotion = useReducedMotion();
  const params = useSearchParams();
  const filters = useMemo(() => {
    const read = readReportFilters(new URLSearchParams(params));
    // A case shows all of its reports, so only the page number applies there.
    return caseId
      ? { ...DEFAULT_REPORT_FILTERS, page: read.page, caseId }
      : read;
  }, [params, caseId]);
  const setFilters = useCallback((next: ReportFiltersValue) => {
    const { pathname, search } = window.location;
    window.history.replaceState(
      null,
      "",
      pathname + writeReportFilters(next, new URLSearchParams(search)),
    );
  }, []);
  const changeFilters = useCallback(
    (next: ReportFiltersValue) => setFilters({ ...next, page: 1 }),
    [setFilters],
  );
  const query = useReports(filters);
  const filtered =
    writeReportFilters({
      ...filters,
      page: 1,
      sort: DEFAULT_REPORT_FILTERS.sort,
    }) !== "";

  const lastPage = Math.max(1, query.data?.totalPages ?? 1);
  const pastEnd =
    query.isSuccess && !query.isPlaceholderData && filters.page > lastPage;
  useEffect(() => {
    if (pastEnd) setFilters({ ...filters, page: lastPage });
  }, [pastEnd, filters, lastPage, setFilters]);

  const animation = prefersReducedMotion
    ? undefined
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="space-y-5 pb-10">
      <motion.header
        {...animation}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {caseId ? "Generated reports" : "Reports"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Open and download research reports. Each report belongs to one
            completed analysis and keeps the data it was made from.
          </p>
        </div>
      </motion.header>

      <motion.div {...animation} transition={{ duration: 0.35, delay: 0.05 }}>
        {caseId ? (
          <p className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Showing the reports of this case only.
          </p>
        ) : (
          <ReportFilters
            modelVersions={query.data?.modelVersions ?? []}
            value={filters}
            onChange={changeFilters}
          />
        )}
      </motion.div>

      {query.isPending ? <ReportsSkeleton /> : null}

      {query.isError ? (
        <section className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center">
          <h2 className="font-semibold text-foreground">
            Reports could not be loaded
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try the request again.
          </p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <HiArrowPath
              aria-hidden="true"
              className={`size-4 ${query.isFetching ? "animate-spin" : ""}`}
            />
            {query.isFetching ? "Retrying…" : "Retry"}
          </button>
        </section>
      ) : null}

      {query.data && !query.isError ? (
        <motion.div {...animation} transition={{ duration: 0.35, delay: 0.1 }}>
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {query.data.total} report{query.data.total === 1 ? "" : "s"}
            </p>
            {query.isFetching ? (
              <span className="text-xs text-muted-foreground">Refreshing…</span>
            ) : null}
          </div>
          {query.data.total === 0 ? (
            <ReportsEmpty caseId={caseId} filtered={filtered} />
          ) : (
            <ReportsTable
              reports={query.data.items}
              detailsQuery={
                caseId
                  ? `?case=${encodeURIComponent(caseId)}`
                  : writeReportFilters(filters)
              }
              page={query.data.page}
              totalPages={query.data.totalPages}
              onPageChange={(page) => setFilters({ ...filters, page })}
            />
          )}
        </motion.div>
      ) : null}
    </div>
  );
}
