"use client";

import { motion, useReducedMotion } from "motion/react";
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
  const reduceMotion = useReducedMotion();

  return (
    <motion.header
      initial={reduceMotion ? false : { opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Clinical overview
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Welcome back, {doctorName}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Monitor case activity, AI predictions, and clinical review workload from
          one secure workspace.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Last updated {formatDateTime(lastUpdatedAt)}
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <DashboardTimeFilter
          value={range}
          onChange={onRangeChange}
          disabled={isRefreshing}
        />
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-card-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiRefreshCw
            aria-hidden="true"
            className={isRefreshing ? "size-4 animate-spin motion-reduce:animate-none" : "size-4"}
          />
          {isRefreshing ? "Refreshing" : "Refresh"}
        </button>
      </div>
    </motion.header>
  );
}
