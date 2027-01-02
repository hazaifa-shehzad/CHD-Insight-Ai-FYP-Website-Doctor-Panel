import {
  CHART_COLORS,
  PREDICTION_LABELS,
} from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { PredictionDistributionPoint } from "@/features/doctor/dashboard/types/dashboard.types";
import { formatCount } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface PredictionDistributionChartProps {
  data: PredictionDistributionPoint[];
}

const classes: Record<
  PredictionDistributionPoint["key"],
  { label: string; color: string }
> = {
  CHD: { label: PREDICTION_LABELS.chd, color: CHART_COLORS.chd },
  Non_CHD: { label: PREDICTION_LABELS["non-chd"], color: CHART_COLORS.nonChd },
};

/** One bar cut into shares, with the exact numbers underneath. */
export function PredictionDistributionChart({
  data,
}: PredictionDistributionChartProps) {
  // The server leaves out a class that it counted zero times.
  const points = (["CHD", "Non_CHD"] as const).map((key) => ({
    key,
    value: data.find((item) => item.key === key)?.value ?? 0,
  }));
  const total = points.reduce((sum, item) => sum + item.value, 0);
  const share = (value: number) => (total === 0 ? 0 : (value / total) * 100);

  return (
    <section
      className="rounded-xl border border-border bg-card p-5"
      aria-labelledby="prediction-distribution-heading"
    >
      <h2
        id="prediction-distribution-heading"
        className="text-lg font-semibold"
      >
        Prediction distribution
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Newest completed analysis of each case
      </p>
      {total === 0 ? (
        <p className="mt-4 rounded-lg bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
          No prediction data is available for this period.
        </p>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="mt-4 flex h-6 gap-0.5 overflow-hidden rounded-md"
          >
            {points.map((item) => (
              <span
                key={item.key}
                title={`${classes[item.key].label}: ${share(item.value).toFixed(1)}%`}
                className="h-full transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{
                  width: `${share(item.value)}%`,
                  background: classes[item.key].color,
                }}
              />
            ))}
          </div>
          <ul className="mt-4 space-y-2.5">
            {points.map((item) => (
              <li
                key={item.key}
                className="grid grid-cols-[minmax(0,1fr)_auto_3.75rem] items-center gap-3 text-sm"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      background: classes[item.key].color,
                    }}
                  />
                  <span className="truncate">{classes[item.key].label}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {formatCount(item.value)}
                </span>
                <span className="text-right font-semibold tabular-nums">
                  {share(item.value).toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
