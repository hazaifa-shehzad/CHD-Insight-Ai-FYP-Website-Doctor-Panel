"use client";

import type { ChangeEvent } from "react";
import { FiCalendar, FiChevronDown } from "react-icons/fi";

import { DASHBOARD_TIME_RANGE_OPTIONS } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { DashboardTimeRange } from "@/features/doctor/dashboard/types/dashboard.types";

interface DashboardTimeFilterProps {
  value: DashboardTimeRange;
  onChange: (value: DashboardTimeRange) => void;
  disabled?: boolean;
}

export function DashboardTimeFilter({
  value,
  onChange,
  disabled = false,
}: DashboardTimeFilterProps) {
  return (
    <label className="relative inline-flex min-w-44 items-center">
      <span className="sr-only">Dashboard time range</span>
      <FiCalendar
        aria-hidden="true"
        className="pointer-events-none absolute left-3 size-4 text-muted-foreground"
      />
      <select
        value={value}
        disabled={disabled}
        onChange={(event: ChangeEvent<HTMLSelectElement>) =>
          onChange(event.target.value as DashboardTimeRange)
        }
        className="h-10 w-full appearance-none rounded-lg border border-border bg-card py-2 pl-9 pr-9 text-sm font-medium text-card-foreground shadow-sm outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {DASHBOARD_TIME_RANGE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
      />
    </label>
  );
}
