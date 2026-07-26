"use client";

import { motion, useReducedMotion } from "motion/react";
import { useCallback, useState } from "react";
import { HiArrowPath, HiOutlineDocumentText } from "react-icons/hi2";

import { DEFAULT_REPORT_FILTERS } from "../constants/report.constants";
import { useReports } from "../hooks/use-reports";
import type { ReportFilters as ReportFiltersValue } from "../types/report.types";
import { ReportDetailsScreen } from "./report-details-screen";
import { ReportFilters } from "./report-filters";
import { ReportsSkeleton } from "./reports-skeleton";
import { ReportsTable } from "./reports-table";

export function ReportsScreen({
  defaultSearch = "",
  caseId,
}: {
  defaultSearch?: string;
  caseId?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [filters, setFilters] = useState<ReportFiltersValue>({
    ...DEFAULT_REPORT_FILTERS,
    search: defaultSearch,
  });
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const query = useReports(filters);
  const openReport = useCallback(
    (reportId: string) => setSelectedReportId(reportId),
    [],
  );

  if (selectedReportId) {
    return (
      <ReportDetailsScreen
        reportId={selectedReportId}
        onBack={() => setSelectedReportId(null)}
      />
    );
  }

  const animation = prefersReducedMotion
    ? undefined
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <main className="space-y-5 pb-10">
      <motion.header
        {...animation}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between sm:p-6"
      >
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <HiOutlineDocumentText aria-hidden="true" className="size-4" />
            Clinical reporting
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {caseId ? "Generated reports" : "Reports"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Review, filter, regenerate, and download decision-support reports
            with traceable model and explainability information.
          </p>
        </div>
      </motion.header>

      <motion.div {...animation} transition={{ duration: 0.35, delay: 0.05 }}>
        {caseId ? (
          <p className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            Showing reports generated specifically for this case.
          </p>
        ) : (
          <ReportFilters
            value={filters}
            onChange={(next) => setFilters({ ...next, page: 1 })}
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

      {query.data ? (
        <motion.div {...animation} transition={{ duration: 0.35, delay: 0.1 }}>
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {query.data.total} report{query.data.total === 1 ? "" : "s"}
            </p>
            {query.isFetching ? (
              <span className="text-xs text-muted-foreground">Refreshing…</span>
            ) : null}
          </div>
          <ReportsTable
            reports={query.data.items}
            onView={openReport}
            page={query.data.page}
            totalPages={query.data.totalPages}
            onPageChange={(page) =>
              setFilters((current) => ({ ...current, page }))
            }
          />
        </motion.div>
      ) : null}
    </main>
  );
}
