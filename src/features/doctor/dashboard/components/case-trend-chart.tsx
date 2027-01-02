"use client";

import { motion, useReducedMotion } from "motion/react";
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
import {
  formatFullUtcDay,
  formatUtcDay,
} from "@/features/doctor/dashboard/utils/dashboard.utils";

interface CaseTrendChartProps {
  data: CaseTrendPoint[];
}

const seriesLabels: Record<string, string> = {
  totalCases: "Total cases",
  chdCases: "CHD predictions",
  nonChdCases: "Non-CHD predictions",
};

export function CaseTrendChart({ data }: CaseTrendChartProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="flex flex-col rounded-xl border border-border bg-card p-5"
      aria-labelledby="case-trend-heading"
    >
      <div className="mb-5">
        <h2 id="case-trend-heading" className="text-lg font-semibold">
          Case trend
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Cases by the day they were created (UTC)
        </p>
      </div>

      {data.every((day) => day.totalCases === 0) ? (
        <div className="flex h-80 items-center justify-center rounded-lg bg-muted px-6 text-center text-sm text-muted-foreground">
          No case trend data is available for this period.
        </div>
      ) : (
        <div
          className="h-80 w-full xl:h-auto xl:min-h-80 xl:flex-1"
          role="img"
          aria-label={`Line chart of new cases per day, from ${formatFullUtcDay(data[0].date)} to ${formatFullUtcDay(data[data.length - 1].date)}, with the AI prediction of these cases`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={formatUtcDay}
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
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "0.5rem",
                  color: "var(--foreground)",
                }}
                labelStyle={{ fontWeight: 600 }}
                labelFormatter={(day: unknown) => formatFullUtcDay(String(day))}
                formatter={(value: unknown, name: unknown) => [
                  String(value),
                  seriesLabels[String(name)] ?? String(name),
                ]}
              />
              <Legend
                formatter={(value: unknown) => (
                  <span className="mr-3 text-foreground">
                    {seriesLabels[String(value)] ?? String(value)}
                  </span>
                )}
                iconType="plainline"
                wrapperStyle={{ fontSize: "14px", paddingTop: "12px" }}
              />
              <Area
                type="monotone"
                dataKey="totalCases"
                stroke={CHART_COLORS.total}
                fill={CHART_COLORS.total}
                fillOpacity={0.22}
                strokeWidth={2}
                animationDuration={reduceMotion ? 0 : 700}
              />
              <Line
                type="monotone"
                dataKey="chdCases"
                stroke={CHART_COLORS.chd}
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 4 }}
                animationDuration={reduceMotion ? 0 : 750}
              />
              <Line
                type="monotone"
                dataKey="nonChdCases"
                stroke="var(--foreground)"
                strokeDasharray="4 4"
                strokeWidth={1.75}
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
