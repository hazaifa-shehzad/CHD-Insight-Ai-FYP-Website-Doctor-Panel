"use client";

import { FiRefreshCw } from "react-icons/fi";

import { DashboardTimeFilter } from "@/features/doctor/dashboard/components/dashboard-time-filter";
import type { DashboardTimeRange } from "@/features/doctor/dashboard/types/dashboard.types";
import { formatDateTime } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface DashboardHeaderProps {
  doctorName: string;
  lastUpdatedAt: string;
  range: DashboardTimeRange;
  isRefreshing: boolean;
  onRangeChange: (range: DashboardTimeRange) => void;
  onRefresh: () => void;
}

export function DashboardHeader({
  doctorName,
  lastUpdatedAt,
  range,
  isRefreshing,
  onRangeChange,
  onRefresh,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          Welcome back, {doctorName}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Last updated {formatDateTime(lastUpdatedAt)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <DashboardTimeFilter
          value={range}
          onChange={onRangeChange}
          disabled={isRefreshing}
        />
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiRefreshCw
            aria-hidden="true"
            className={
              isRefreshing
                ? "size-4 animate-spin motion-reduce:animate-none"
                : "size-4"
            }
          />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>
    </header>
  );
}
