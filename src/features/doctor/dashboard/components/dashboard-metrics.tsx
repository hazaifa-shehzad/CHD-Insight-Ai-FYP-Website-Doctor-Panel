"use client";

import { useReducedMotion } from "motion/react";
import CountUp from "react-countup";

import type {
  DashboardMetric,
  DashboardMetrics as DashboardMetricsData,
} from "@/features/doctor/dashboard/types/dashboard.types";
import {
  formatCompactNumber,
  getChangeDirection,
} from "@/features/doctor/dashboard/utils/dashboard.utils";

interface DashboardMetricsProps {
  metrics: DashboardMetricsData;
}

/** The four counts in one strip, read left to right. */
export function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  const items: { title: string; metric: DashboardMetric }[] = [
    { title: "Total cases", metric: metrics.totalCases },
    { title: "CHD cases", metric: metrics.chdCases },
    { title: "Non-CHD cases", metric: metrics.nonChdCases },
    { title: "Pending cases", metric: metrics.pendingCases },
  ];

  return (
    <section aria-labelledby="dashboard-metrics-heading">
      <h2 id="dashboard-metrics-heading" className="sr-only">
        Dashboard metrics
      </h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 rounded-xl bg-field p-5 sm:p-6 xl:grid-cols-4">
        {items.map((item) => (
          <Metric key={item.title} {...item} />
        ))}
      </dl>
    </section>
  );
}

function Metric({ title, metric }: { title: string; metric: DashboardMetric }) {
  const reduceMotion = useReducedMotion();
  const direction = getChangeDirection(metric.changePercentage ?? 0);
  const change = Math.abs(metric.changePercentage ?? 0).toFixed(1);
  const words = {
    increase: `Up ${change}%`,
    decrease: `Down ${change}%`,
    unchanged: "No change",
  }[direction];

  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-[0.9375rem] font-medium">{title}</dt>
      <dd className="mt-2 text-4xl font-semibold leading-none tracking-[-0.03em] tabular-nums sm:text-5xl">
        <CountUp
          end={metric.value}
          duration={reduceMotion ? 0 : 0.9}
          formattingFn={formatCompactNumber}
          preserveValue
        />
      </dd>
      <dd className="mt-3 text-sm leading-5">
        {metric.changePercentage === null ? null : (
          <span className="font-semibold">{words} </span>
        )}
        <span className="text-muted-foreground">{metric.comparisonLabel}</span>
      </dd>
    </div>
  );
}
