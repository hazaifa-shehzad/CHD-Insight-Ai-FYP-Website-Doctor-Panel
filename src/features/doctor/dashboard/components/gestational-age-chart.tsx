"use client";

import type {
  CasePrediction,
  RecentCase,
} from "@/features/doctor/dashboard/types/dashboard.types";
import { formatPredictionLabel } from "@/features/doctor/dashboard/utils/dashboard.utils";

interface GestationalAgeChartProps {
  cases: RecentCase[];
  onCaseSelect: (caseId: string) => void;
}

// The weeks that the clinical form accepts.
const FIRST_WEEK = 10;
const LAST_WEEK = 42;
const TICKS = [10, 14, 18, 22, 26, 30, 34, 38, 42];

const dots: Record<CasePrediction, string> = {
  chd: "bg-primary",
  "non-chd": "bg-[var(--chart-other)]",
  pending: "bg-card ring-2 ring-inset ring-[var(--chart-other)]",
};

const place = (week: number) =>
  ((week - FIRST_WEEK) / (LAST_WEEK - FIRST_WEEK)) * 100;

/** Every recent case as a dot on its recorded week of pregnancy. */
export function GestationalAgeChart({
  cases,
  onCaseSelect,
}: GestationalAgeChartProps) {
  const stack = new Map<number, number>();
  const points = cases.flatMap(({ gestationalAgeWeeks: week, ...item }) => {
    if (week === null || week < FIRST_WEEK || week > LAST_WEEK) return [];
    const level = stack.get(week) ?? 0;
    stack.set(week, level + 1);
    return [{ ...item, week, level }];
  });
  const left = cases.length - points.length;
  const height = Math.max(3, ...stack.values()) * 26;
  const results = ["chd", "non-chd", "pending"] as const;

  return (
    <section
      className="rounded-xl border border-border bg-card p-5"
      aria-labelledby="gestational-age-heading"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="gestational-age-heading" className="text-lg font-semibold">
          Recent cases by week of pregnancy
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {results.map((result) => (
            <li key={result} className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`size-2.5 rounded-full ${dots[result]}`}
              />
              {formatPredictionLabel(result)}
            </li>
          ))}
        </ul>
      </div>
      <div className="px-3 pt-5">
        <div className="relative" style={{ height }}>
          {points.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onCaseSelect(item.id)}
              title={`${item.caseReference}, week ${item.week}`}
              aria-label={`Open ${item.caseReference}: week ${item.week}, ${formatPredictionLabel(item.prediction)}`}
              className="absolute grid size-6 -translate-x-1/2 place-items-center rounded-full transition-transform duration-200 hover:scale-125"
              style={{
                left: `${place(item.week)}%`,
                bottom: item.level * 24 + 2,
              }}
            >
              <span
                aria-hidden="true"
                className={`size-4 rounded-full ${dots[item.prediction]}`}
              />
            </button>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="relative h-8 border-t border-input text-sm text-muted-foreground"
        >
          {TICKS.map((week) => (
            <span
              key={week}
              className="absolute top-2 -translate-x-1/2 tabular-nums"
              style={{ left: `${place(week)}%` }}
            >
              {week}
            </span>
          ))}
        </div>
      </div>
      {left > 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {left} recent {left === 1 ? "case is" : "cases are"} not shown,
          because no single week from {FIRST_WEEK} to {LAST_WEEK} is recorded.
        </p>
      ) : points.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No cases were created in this period.
        </p>
      ) : null}
    </section>
  );
}
