"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CHART_COLORS } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { ChartDistributionPoint } from "@/features/doctor/dashboard/types/dashboard.types";

interface CaseStatusChartProps {
  data: ChartDistributionPoint[];
}

const colorByKey: Record<string, string> = {
  completed: CHART_COLORS.completed,
  ready_for_analysis: CHART_COLORS.ready_for_analysis,
  processing: CHART_COLORS.processing,
  draft: CHART_COLORS.draft,
  failed: CHART_COLORS.failed,
  archived: CHART_COLORS.archived,
};

export function CaseStatusChart({ data }: CaseStatusChartProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, delay: 0.08, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-labelledby="case-status-heading"
    >
      <div>
        <h2
          id="case-status-heading"
          className="text-base font-semibold text-card-foreground"
        >
          Case workflow status
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Current progress of the latest submitted cases.
        </p>
      </div>

      {data.length === 0 ? (
        <div className="mt-5 flex h-64 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-6 text-center text-sm text-muted-foreground">
          No case status data is available.
        </div>
      ) : (
        <div
          className="mt-5 h-64 w-full"
          role="img"
          aria-label="Bar chart showing case workflow statuses"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 6, right: 4, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                stroke={CHART_COLORS.grid}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                interval={0}
                tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
                tickFormatter={(value: unknown) => String(value)}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: "hsl(var(--muted, 210 40% 96%) / 0.45)" }}
                contentStyle={{
                  background: "hsl(var(--card, 0 0% 100%))",
                  border: "1px solid hsl(var(--border, 214 22% 88%))",
                  borderRadius: "0.625rem",
                  color: "hsl(var(--card-foreground, 222 47% 11%))",
                }}
                formatter={(value: unknown) => [String(value), "Cases"]}
              />
              <Bar
                dataKey="value"
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
                animationDuration={reduceMotion ? 0 : 750}
              >
                {data.map((item) => (
                  <Cell
                    key={item.key}
                    fill={colorByKey[item.key] ?? CHART_COLORS.total}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.section>
  );
}
