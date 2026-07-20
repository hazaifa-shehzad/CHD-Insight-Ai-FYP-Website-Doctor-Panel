"use client";

import { motion, useReducedMotion } from "motion/react";
import { useDeferredValue, useState } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { CaseHistoryTable } from "@/features/doctor/history/components/case-history-table";
import { HistoryFilters } from "@/features/doctor/history/components/history-filters";
import { HistoryTableSkeleton } from "@/features/doctor/history/components/history-table-skeleton";
import { useCaseHistory } from "@/features/doctor/history/hooks/use-case-history";
import type { HistoryQuery, HistorySortField } from "@/features/doctor/history/types/history.types";
import { DEFAULT_HISTORY_QUERY, updateHistoryQuery } from "@/features/doctor/history/utils/history-query.utils";

export function HistoryScreen() {
  const [query, setQuery] = useState<HistoryQuery>(DEFAULT_HISTORY_QUERY);
  const deferredSearch = useDeferredValue(query.search);
  const reduce = useReducedMotion();
  const history = useCaseHistory({ ...query, search: deferredSearch });
  const handleChange = (patch: Partial<HistoryQuery>) => setQuery((current) => updateHistoryQuery(current, patch));
  const handleSort = (field: HistorySortField) => setQuery((current) => ({
    ...current,
    page: 1,
    sortBy: field,
    sortDirection: current.sortBy === field && current.sortDirection === "asc" ? "desc" : "asc",
  }));

  return (
    <motion.main initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="mx-auto w-full max-w-7xl space-y-5">
      <header>
        <p className="text-sm font-semibold text-primary">Doctor portal</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Case history</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">Search, filter, and review anonymized cases, analysis outcomes, and workflow status.</p>
      </header>
      <HistoryFilters query={query} onChange={handleChange} onReset={() => setQuery(DEFAULT_HISTORY_QUERY)} />
      {history.isLoading ? <HistoryTableSkeleton /> : null}
      {history.isError ? (
        <section className="rounded-xl border border-destructive/20 bg-destructive/5 p-6" role="alert">
          <div className="flex gap-3"><FiAlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" /><div><h2 className="font-semibold text-foreground">Unable to load case history</h2><p className="mt-1 text-sm text-muted-foreground">The case records could not be retrieved. Your current filters have been preserved.</p><button type="button" onClick={() => history.refetch()} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><FiRefreshCw aria-hidden="true" /> Retry</button></div></div>
        </section>
      ) : null}
      {history.data ? <CaseHistoryTable data={history.data} sortBy={query.sortBy} sortDirection={query.sortDirection} onSort={handleSort} onPageChange={(page) => handleChange({ page })} isFetching={history.isFetching && !history.isLoading} /> : null}
    </motion.main>
  );
}
