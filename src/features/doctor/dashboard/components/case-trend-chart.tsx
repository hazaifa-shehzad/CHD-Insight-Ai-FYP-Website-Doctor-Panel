"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { CHART_COLORS } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { CaseTrendPoint } from "@/features/doctor/dashboard/types/dashboard.types";

interface CaseTrendChartProps {
  data: CaseTrendPoint[];
}

const seriesLabels: Record<string, string> = {
  totalCases: "Total cases",
  chdCases: "CHD cases",
  nonChdCases: "Non-CHD cases",
};

export function CaseTrendChart({ data }: CaseTrendChartProps) {
  const reduceMotion = useReducedMotion();
  const gradientId = useId().replaceAll(":", "");

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-labelledby="case-trend-heading"
    >
      <div className="mb-5">
        <h2
          id="case-trend-heading"
          className="text-base font-semibold text-card-foreground"
        >
          Case trend
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submitted cases and prediction outcomes over the selected period.
        </p>
      </div>

      {data.length === 0 ? (
        <div className="flex h-80 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-6 text-center text-sm text-muted-foreground">
          No case trend data is available for this period.
        </div>
      ) : (
        <div
          className="h-80 w-full"
          role="img"
          aria-label="Line chart showing total, CHD, and non-CHD case trends"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor={CHART_COLORS.total}
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="95%"
                    stopColor={CHART_COLORS.total}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke={CHART_COLORS.grid}
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
                minTickGap={22}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
              />
              <Tooltip
                cursor={{ stroke: CHART_COLORS.grid }}
                contentStyle={{
                  background: "hsl(var(--card, 0 0% 100%))",
                  border: "1px solid hsl(var(--border, 214 22% 88%))",
                  borderRadius: "0.625rem",
                  color: "hsl(var(--card-foreground, 222 47% 11%))",
                  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.12)",
                }}
                labelStyle={{ fontWeight: 600 }}
                formatter={(value: unknown, name: unknown) => [
                  String(value),
                  seriesLabels[String(name)] ?? String(name),
                ]}
              />
              <Legend
                formatter={(value: unknown) =>
                  seriesLabels[String(value)] ?? String(value)
                }
                wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
              />
              <Area
                type="monotone"
                dataKey="totalCases"
                stroke={CHART_COLORS.total}
                fill={`url(#${gradientId})`}
                strokeWidth={2}
                animationDuration={reduceMotion ? 0 : 700}
              />
              <Line
                type="monotone"
                dataKey="chdCases"
                stroke={CHART_COLORS.chd}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                animationDuration={reduceMotion ? 0 : 750}
              />
              <Line
                type="monotone"
                dataKey="nonChdCases"
                stroke={CHART_COLORS.nonChd}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                animationDuration={reduceMotion ? 0 : 800}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.section>
  );
}
