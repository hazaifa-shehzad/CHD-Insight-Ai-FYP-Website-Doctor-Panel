"use client";

import CountUp from "react-countup";
import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiActivity, FiArrowDownRight, FiArrowUpRight, FiMinus } from "react-icons/fi";

import type {
  DashboardMetric,
  MetricTone,
} from "@/features/doctor/dashboard/types/dashboard.types";
import {
  formatCompactNumber,
  getChangeDirection,
} from "@/features/doctor/dashboard/utils/dashboard.utils";

interface MetricCardProps {
  title: string;
  description: string;
  metric: DashboardMetric;
  icon: IconType;
  tone: MetricTone;
}

const toneClasses: Record<
  MetricTone,
  { icon: string; surface: string; value: string }
> = {
  neutral: {
    icon: "text-primary",
    surface: "bg-primary/10",
    value: "text-foreground",
  },
  critical: {
    icon: "text-destructive",
    surface: "bg-destructive/10",
    value: "text-foreground",
  },
  positive: {
    icon: "text-primary",
    surface: "bg-primary/10",
    value: "text-foreground",
  },
  warning: {
    icon: "text-amber-700 dark:text-amber-300",
    surface: "bg-amber-500/10",
    value: "text-foreground",
  },
};

export function MetricCard({
  title,
  description,
  metric,
  icon: Icon,
  tone,
}: MetricCardProps) {
  const reduceMotion = useReducedMotion();
  const direction = getChangeDirection(metric.changePercentage);
  const DirectionIcon =
    direction === "increase"
      ? FiArrowUpRight
      : direction === "decrease"
        ? FiArrowDownRight
        : FiMinus;
  const absoluteChange = Math.abs(metric.changePercentage);
  const styles = toneClasses[tone];

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className={`mt-2 text-3xl font-semibold tracking-tight ${styles.value}`}>
            <CountUp
              end={metric.value}
              duration={reduceMotion ? 0 : 0.9}
              formattingFn={formatCompactNumber}
              preserveValue
            />
          </p>
        </div>
        <span
          className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${styles.surface} ${styles.icon}`}
        >
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>

      <p className="mt-3 text-xs leading-5 text-muted-foreground">{description}</p>

      <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs">
        <span
          className={
            direction === "increase"
              ? "inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-300"
              : direction === "decrease"
                ? "inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300"
                : "inline-flex items-center gap-1 font-semibold text-muted-foreground"
          }
        >
          <DirectionIcon aria-hidden="true" className="size-3.5" />
          {absoluteChange.toFixed(1)}%
        </span>
        <span className="truncate text-muted-foreground">
          {metric.comparisonLabel}
        </span>
      </div>
    </motion.article>
  );
}

interface TotalCasesCardProps {
  metric: DashboardMetric;
}

export function TotalCasesCard({ metric }: TotalCasesCardProps) {
  return (
    <MetricCard
      title="Total cases"
      description="All submitted prenatal screening cases in the selected period."
      metric={metric}
      icon={FiActivity}
      tone="neutral"
    />
  );
}
