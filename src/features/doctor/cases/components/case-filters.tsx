import { HiOutlineArrowPath } from "react-icons/hi2";

import { CaseSearch } from "@/features/cases/components/case-search";
import { CaseStatusFilter } from "@/features/cases/components/case-status-filter";
import { CASE_PRIORITY_OPTIONS } from "@/features/cases/constants/case.constants";
import type {
  CasePriority,
  CaseStatus,
} from "@/features/cases/types/case.types";

interface CaseFiltersProps {
  search: string;
  status: CaseStatus | "all";
  priority: CasePriority | "all";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: CaseStatus | "all") => void;
  onPriorityChange: (value: CasePriority | "all") => void;
  onReset: () => void;
  disabled?: boolean;
}

export function CaseFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onReset,
  disabled = false,
}: CaseFiltersProps) {
  const hasActiveFilters =
    search.length > 0 || status !== "all" || priority !== "all";

  return (
    <section
      aria-label="Case filters"
      className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <CaseSearch
          disabled={disabled}
          onChange={onSearchChange}
          value={search}
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex">
          <CaseStatusFilter
            disabled={disabled}
            onChange={onStatusChange}
            value={status}
          />
          <label className="grid gap-1.5 text-sm font-medium text-foreground">
            <span className="sr-only">Filter by priority</span>
            <select
              className="h-11 min-w-40 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={disabled}
              onChange={(event) =>
                onPriorityChange(event.target.value as CasePriority | "all")
              }
              value={priority}
            >
              {CASE_PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={disabled || !hasActiveFilters}
          onClick={onReset}
          type="button"
        >
          <HiOutlineArrowPath aria-hidden="true" className="size-4" />
          Reset
        </button>
      </div>
    </section>
  );
}
