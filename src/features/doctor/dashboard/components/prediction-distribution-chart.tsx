"use client";

import { motion, useReducedMotion } from "motion/react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { CHART_COLORS } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { ChartDistributionPoint } from "@/features/doctor/dashboard/types/dashboard.types";
import { formatCompactNumber } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface PredictionDistributionChartProps {
  data: ChartDistributionPoint[];
}

const colorByKey: Record<string, string> = {
  chd: CHART_COLORS.chd,
  "non-chd": CHART_COLORS.nonChd,
  pending: CHART_COLORS.pending,
};

export function PredictionDistributionChart({
  data,
}: PredictionDistributionChartProps) {
  const reduceMotion = useReducedMotion();
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: 0.04, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-labelledby="prediction-distribution-heading"
    >
      <div>
        <h2
          id="prediction-distribution-heading"
          className="text-base font-semibold text-card-foreground"
        >
          Prediction distribution
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          AI prediction outcomes across submitted cases.
        </p>
      </div>

      {data.length === 0 ? (
        <div className="mt-5 flex h-56 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-6 text-center text-sm text-muted-foreground">
          No prediction data is available for this period.
        </div>
      ) : (
        <>
          <div
            className="relative mt-2 h-56 w-full"
            role="img"
            aria-label="Donut chart showing CHD, non-CHD, and pending predictions"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="none"
                  animationDuration={reduceMotion ? 0 : 750}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.key}
                      fill={colorByKey[item.key] ?? CHART_COLORS.total}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    formatCompactNumber(Number(value)),
                    String(name),
                  ]}
                  contentStyle={{
                    background: "hsl(var(--card, 0 0% 100%))",
                    border: "1px solid hsl(var(--border, 214 22% 88%))",
                    borderRadius: "0.625rem",
                    color: "hsl(var(--card-foreground, 222 47% 11%))",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-card-foreground">
                {formatCompactNumber(total)}
              </span>
              <span className="text-xs text-muted-foreground">Cases</span>
            </div>
          </div>

          <ul className="space-y-2" aria-label="Prediction distribution legend">
            {data.map((item) => {
              const percentage = total === 0 ? 0 : (item.value / total) * 100;

              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          colorByKey[item.key] ?? CHART_COLORS.total,
                      }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="font-semibold text-card-foreground">
                    {percentage.toFixed(1)}%
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </motion.section>
  );
}
