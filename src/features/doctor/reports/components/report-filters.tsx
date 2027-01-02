"use client";

import { useEffect, useState } from "react";
import { HiMagnifyingGlass, HiXMark } from "react-icons/hi2";

import {
  DEFAULT_REPORT_FILTERS,
  REPORT_DATE_RANGE_OPTIONS,
  REPORT_SORT_OPTIONS,
  REPORT_STATUS_OPTIONS,
} from "../constants/report.constants";
import type { ReportFilters as ReportFiltersValue } from "../types/report.types";

interface ReportFiltersProps {
  value: ReportFiltersValue;
  onChange: (filters: ReportFiltersValue) => void;
  modelVersions: string[];
}

export function ReportFilters({
  value,
  onChange,
  modelVersions,
}: ReportFiltersProps) {
  const [search, setSearch] = useState(value.search);
  const [shownSearch, setShownSearch] = useState(value.search);
  if (shownSearch !== value.search) {
    setShownSearch(value.search);
    if (search.trim() !== value.search) setSearch(value.search);
  }
  useEffect(() => {
    if (search.trim() === value.search) return;
    const timer = setTimeout(
      () => onChange({ ...value, search: search.trim() }),
      300,
    );
    return () => clearTimeout(timer);
  }, [search, value, onChange]);

  const hasActiveFilters =
    search.length > 0 ||
    value.status !== DEFAULT_REPORT_FILTERS.status ||
    value.dateRange !== DEFAULT_REPORT_FILTERS.dateRange ||
    value.result !== DEFAULT_REPORT_FILTERS.result ||
    value.modelVersion !== DEFAULT_REPORT_FILTERS.modelVersion ||
    value.sort !== DEFAULT_REPORT_FILTERS.sort;

  return (
    <section
      aria-label="Report filters"
      className="grid gap-3 rounded-xl border border-border bg-card p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4 xl:[&>:first-child]:col-span-2 2xl:[&>:first-child]:col-span-1 2xl:grid-cols-[minmax(12rem,1.4fr)_repeat(5,minmax(0,1fr))_auto]"
    >
      <label className="relative block">
        <span className="sr-only">Search reports</span>
        <HiMagnifyingGlass
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={search}
          maxLength={200}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by case reference"
          className="min-h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <label>
        <span className="sr-only">Filter by result</span>
        <select
          value={value.result}
          onChange={(event) =>
            onChange({
              ...value,
              result: event.target.value as ReportFiltersValue["result"],
            })
          }
          className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All results</option>
          <option value="CHD">CHD</option>
          <option value="NON_CHD">Non-CHD</option>
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by model version</span>
        <select
          value={value.modelVersion}
          onChange={(event) =>
            onChange({ ...value, modelVersion: event.target.value })
          }
          className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="all">All model versions</option>
          {modelVersions.map((version) => (
            <option key={version} value={version}>
              {version}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by status</span>
        <select
          value={value.status}
          onChange={(event) =>
            onChange({
              ...value,
              status: event.target.value as ReportFiltersValue["status"],
            })
          }
          className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {REPORT_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Filter by date range</span>
        <select
          value={value.dateRange}
          onChange={(event) =>
            onChange({
              ...value,
              dateRange: event.target.value as ReportFiltersValue["dateRange"],
            })
          }
          className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {REPORT_DATE_RANGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        <span className="sr-only">Sort reports</span>
        <select
          value={value.sort}
          onChange={(event) =>
            onChange({
              ...value,
              sort: event.target.value as ReportFiltersValue["sort"],
            })
          }
          className="min-h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {REPORT_SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={() => {
          setSearch("");
          onChange({ ...DEFAULT_REPORT_FILTERS });
        }}
        disabled={!hasActiveFilters}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
      >
        <HiXMark aria-hidden="true" className="size-4" />
        Clear
      </button>
    </section>
  );
}
