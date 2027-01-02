"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { CaseHistoryTable } from "@/features/doctor/history/components/case-history-table";
import { HistoryFilters } from "@/features/doctor/history/components/history-filters";
import { HistoryTableSkeleton } from "@/features/doctor/history/components/history-table-skeleton";
import { useCaseHistory } from "@/features/doctor/history/hooks/use-case-history";
import type {
  HistoryQuery,
  HistorySortField,
} from "@/features/doctor/history/types/history.types";
import {
  DEFAULT_HISTORY_QUERY,
  hasValidDates,
  isHistoryFiltered,
  readHistoryQuery,
  updateHistoryQuery,
  writeHistoryQuery,
} from "@/features/doctor/history/utils/history-query.utils";

/** The address holds the list state, so refresh and back show the same cases. */
export function HistoryScreen() {
  const reduce = useReducedMotion();
  const params = useSearchParams();
  const query = useMemo(
    () => readHistoryQuery(new URLSearchParams(params)),
    [params],
  );
  const setQuery = useCallback((next: HistoryQuery) => {
    const { pathname, search } = window.location;
    window.history.replaceState(
      null,
      "",
      pathname + writeHistoryQuery(next, new URLSearchParams(search)),
    );
  }, []);
  const change = useCallback(
    (patch: Partial<HistoryQuery>) =>
      setQuery(updateHistoryQuery(query, patch)),
    [query, setQuery],
  );
  const handleSort = (field: HistorySortField) =>
    change({
      sortBy: field,
      sortDirection:
        query.sortBy === field && query.sortDirection === "asc"
          ? "desc"
          : "asc",
    });

  const history = useCaseHistory(query);
  const validDates = hasValidDates(query);
  const lastPage = Math.max(1, history.data?.totalPages ?? 1);
  const pastEnd =
    history.isSuccess && !history.isPlaceholderData && query.page > lastPage;
  useEffect(() => {
    if (pastEnd) setQuery({ ...query, page: lastPage });
  }, [pastEnd, query, lastPage, setQuery]);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-5"
    >
      <header>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Case history
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
          Every case with its latest analysis. Open a result directly, or open
          all analyses of a case to see earlier attempts.
        </p>
      </header>
      <HistoryFilters
        query={query}
        onChange={change}
        onReset={() =>
          setQuery({
            ...query,
            search: DEFAULT_HISTORY_QUERY.search,
            status: DEFAULT_HISTORY_QUERY.status,
            dateFrom: DEFAULT_HISTORY_QUERY.dateFrom,
            dateTo: DEFAULT_HISTORY_QUERY.dateTo,
            page: 1,
          })
        }
      />
      {!validDates ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-foreground"
        >
          The first study date must be on or before the last one. Change one of
          the dates to see cases.
        </p>
      ) : history.isError ? (
        <section
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-6"
          role="alert"
        >
          <div className="flex gap-3">
            <FiAlertCircle
              className="mt-0.5 size-5 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-semibold text-foreground">
                Unable to load case history
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The cases could not be loaded. Your filters are still set.
              </p>
              <button
                type="button"
                onClick={() => void history.refetch()}
                disabled={history.isFetching}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                <FiRefreshCw aria-hidden="true" />
                {history.isFetching ? "Loading…" : "Retry"}
              </button>
            </div>
          </div>
        </section>
      ) : history.data && !pastEnd ? (
        <CaseHistoryTable
          data={history.data}
          sortBy={query.sortBy}
          sortDirection={query.sortDirection}
          onSort={handleSort}
          onPageChange={(page) => change({ page })}
          onPageSizeChange={(pageSize) => change({ pageSize })}
          isFetching={history.isFetching}
          filtered={isHistoryFiltered(query)}
        />
      ) : (
        <HistoryTableSkeleton />
      )}
    </motion.div>
  );
}
