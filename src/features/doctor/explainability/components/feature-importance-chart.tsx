"use client";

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

import type { ClinicalFeatureImportanceItem } from "../types/explainability.types";
import { toFeatureImportanceChartData } from "../utils/feature-importance.utils";

interface FeatureImportanceChartProps {
  features: ClinicalFeatureImportanceItem[];
}

interface TooltipPayloadItem {
  value?: number;
  payload?: {
    feature?: string;
    direction?: "supports-chd" | "supports-non-chd";
  };
}

interface FeatureTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

function FeatureTooltip({ active, payload }: FeatureTooltipProps) {
  const item = payload?.[0];

  if (!active || !item?.payload) {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-popover-foreground">
        {item.payload.feature}
      </p>
      <p className="text-muted-foreground">Importance: {item.value ?? 0}%</p>
      <p className="text-muted-foreground">
        Direction:{" "}
        {item.payload.direction === "supports-chd"
          ? "Supports CHD"
          : "Supports non-CHD"}
      </p>
    </div>
  );
}

export function FeatureImportanceChart({
  features,
}: FeatureImportanceChartProps) {
  const data = toFeatureImportanceChartData(features);
  const chartHeight = Math.max(280, data.length * 58);

  return (
    <div
      className="w-full"
      style={{ height: chartHeight }}
      aria-label="Clinical feature importance chart"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 18, bottom: 8, left: 8 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            opacity={0.25}
          />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(value: number) => `${value}%`}
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="feature"
            width={136}
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<FeatureTooltip />} cursor={{ opacity: 0.08 }} />
          <Bar
            dataKey="importance"
            radius={[0, 6, 6, 0]}
            animationDuration={500}
          >
            {data.map((item) => (
              <Cell
                key={item.id}
                className={
                  item.direction === "supports-chd"
                    ? "fill-primary"
                    : "fill-muted-foreground"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
