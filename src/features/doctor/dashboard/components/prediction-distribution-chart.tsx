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

/** One bar cut into shares, with the exact numbers underneath. */
export function PredictionDistributionChart({
  data,
}: PredictionDistributionChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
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
      {data.length === 0 ? (
        <p className="mt-4 rounded-lg bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
          No prediction data is available for this period.
        </p>
      ) : (
        <>
          <div
            aria-hidden="true"
            className="mt-4 flex h-6 gap-0.5 overflow-hidden rounded-md"
          >
            {data.map((item) => (
              <span
                key={item.key}
                title={`${item.label}: ${share(item.value).toFixed(1)}%`}
                className="h-full transition-[width] duration-700 ease-out motion-reduce:transition-none"
                style={{
                  width: `${share(item.value)}%`,
                  background: colorByKey[item.key] ?? CHART_COLORS.total,
                }}
              />
            ))}
          </div>
          <ul className="mt-4 space-y-2.5">
            {data.map((item) => (
              <li
                key={item.key}
                className="grid grid-cols-[minmax(0,1fr)_auto_3.75rem] items-center gap-3 text-sm"
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full"
                    style={{
                      background: colorByKey[item.key] ?? CHART_COLORS.total,
                    }}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {formatCompactNumber(item.value)}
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
