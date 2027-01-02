"use client";

import { useCallback } from "react";
import { FiFilter, FiRotateCcw } from "react-icons/fi";
import { HistoryDateFilter } from "@/features/doctor/history/components/history-date-filter";
import { HistorySearch } from "@/features/doctor/history/components/history-search";
import { HistoryStatusFilter } from "@/features/doctor/history/components/history-status-filter";
import type { HistoryQuery } from "@/features/doctor/history/types/history.types";
import { isHistoryFiltered } from "@/features/doctor/history/utils/history-query.utils";

interface HistoryFiltersProps {
  query: HistoryQuery;
  onChange: (patch: Partial<HistoryQuery>) => void;
  onReset: () => void;
}

export function HistoryFilters({
  query,
  onChange,
  onReset,
}: HistoryFiltersProps) {
  const active = isHistoryFiltered(query);
  const search = useCallback(
    (value: string) => onChange({ search: value }),
    [onChange],
  );
  return (
    <section
      aria-label="Case history filters"
      className="rounded-xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FiFilter className="size-4 text-primary" aria-hidden="true" />
          Filters
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={!active}
          className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
        >
          <FiRotateCcw aria-hidden="true" /> Reset
        </button>
      </div>
      <div className="grid items-end gap-3 lg:grid-cols-[minmax(16rem,1fr)_13rem_minmax(17rem,0.85fr)]">
        <HistorySearch value={query.search} onChange={search} />
        <HistoryStatusFilter
          value={query.status}
          onChange={(status) => onChange({ status })}
        />
        <HistoryDateFilter
          dateFrom={query.dateFrom}
          dateTo={query.dateTo}
          onChange={onChange}
        />
      </div>
    </section>
  );
}
