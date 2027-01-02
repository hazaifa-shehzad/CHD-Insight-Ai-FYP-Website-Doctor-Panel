"use client";

import { FiRefreshCw } from "react-icons/fi";

import type { AiServiceStatusData } from "@/features/doctor/dashboard/types/dashboard.types";
import { formatDateTime } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface AiServiceStatusProps {
  service: AiServiceStatusData;
  /** False when the newest check got no answer, so the service may have changed. */
  isCurrent: boolean;
  isRefreshing: boolean;
  onRefresh: () => void;
}

const statusConfig: Record<
  AiServiceStatusData["status"],
  { label: string; dot: string }
> = {
  operational: { label: "Operational", dot: "bg-emerald-600" },
  degraded: { label: "Degraded performance", dot: "bg-amber-500" },
  offline: { label: "Offline", dot: "bg-destructive" },
};

export function AiServiceStatus({
  service,
  isCurrent,
  isRefreshing,
  onRefresh,
}: AiServiceStatusProps) {
  const config = isCurrent
    ? statusConfig[service.status]
    : { label: "Unknown", dot: "bg-muted-foreground" };

  return (
    <section
      className="rounded-xl border border-border bg-card p-5"
      aria-labelledby="ai-status-heading"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="ai-status-heading" className="text-lg font-semibold">
          AI service status
        </h2>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="-my-1 inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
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
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-4">
        <Item label="Status">
          <span className="inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-2.5 shrink-0 rounded-full ${config.dot}`}
            />
            {config.label}
          </span>
        </Item>
        <Item label="Model">{service.modelVersion ?? "Not reported"}</Item>
        <Item label="Latency">
          {service.latencyMs === null
            ? "Not measured"
            : `${service.latencyMs} ms`}
        </Item>
        <Item label="Last checked">
          {formatDateTime(service.lastCheckedAt)}
        </Item>
      </dl>
    </section>
  );
}

function Item({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold">{children}</dd>
    </div>
  );
}
