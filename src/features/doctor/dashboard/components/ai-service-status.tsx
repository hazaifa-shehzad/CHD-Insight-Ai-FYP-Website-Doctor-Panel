"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCpu, FiRefreshCw } from "react-icons/fi";

import type { AiServiceStatusData } from "@/features/doctor/dashboard/types/dashboard.types";
import { formatDateTime } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface AiServiceStatusProps {
  service: AiServiceStatusData;
  isRefreshing: boolean;
  onRefresh: () => void;
}

const statusConfig: Record<
  AiServiceStatusData["status"],
  { label: string; dot: string; text: string; surface: string }
> = {
  operational: {
    label: "Operational",
    dot: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-300",
    surface: "bg-emerald-500/10",
  },
  degraded: {
    label: "Degraded performance",
    dot: "bg-amber-500",
    text: "text-amber-800 dark:text-amber-200",
    surface: "bg-amber-500/10",
  },
  offline: {
    label: "Offline",
    dot: "bg-destructive",
    text: "text-destructive",
    surface: "bg-destructive/10",
  },
};

export function AiServiceStatus({
  service,
  isRefreshing,
  onRefresh,
}: AiServiceStatusProps) {
  const reduceMotion = useReducedMotion();
  const config = statusConfig[service.status];

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.35, delay: 0.05, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-labelledby="ai-status-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="ai-status-heading"
            className="text-base font-semibold text-card-foreground"
          >
            AI service status
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Prediction service health and processing readiness.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Refresh AI service status"
        >
          <FiRefreshCw
            aria-hidden="true"
            className={
              isRefreshing
                ? "size-4 animate-spin motion-reduce:animate-none"
                : "size-4"
            }
          />
        </button>
      </div>

      <div className={`mt-5 rounded-lg p-4 ${config.surface}`}>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 text-sm font-semibold ${config.text}`}
          >
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${config.dot}`}
            />
            {config.label}
          </span>
          <FiCpu aria-hidden="true" className={`size-5 ${config.text}`} />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-muted-foreground">Model</dt>
          <dd className="mt-1 font-semibold text-card-foreground">
            {service.modelVersion}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Latency</dt>
          <dd className="mt-1 font-semibold text-card-foreground">
            {service.latencyMs === null
              ? "Unavailable"
              : `${service.latencyMs} ms`}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-muted-foreground">Last checked</dt>
          <dd className="mt-1 font-semibold text-card-foreground">
            {formatDateTime(service.lastCheckedAt)}
          </dd>
        </div>
      </dl>
    </motion.section>
  );
}
