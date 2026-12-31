import type { ChartDistributionPoint } from "@/features/doctor/dashboard/types/dashboard.types";

interface CaseStatusChartProps {
  data: ChartDistributionPoint[];
}

/** One bar per workflow step. The label and the count sit on the row. */
export function CaseStatusChart({ data }: CaseStatusChartProps) {
  const largest = Math.max(1, ...data.map((item) => item.value));

  return (
    <section
      className="rounded-xl border border-border bg-card p-5"
      aria-labelledby="case-status-heading"
    >
      <h2 id="case-status-heading" className="text-lg font-semibold">
        Case workflow status
      </h2>
      {data.length === 0 ? (
        <p className="mt-4 rounded-lg bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
          No case status data is available.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.map((item) => (
            <li
              key={item.key}
              className="grid grid-cols-[8.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm"
            >
              <span>{item.label}</span>
              <span aria-hidden="true" className="h-2.5 rounded-sm bg-muted">
                <span
                  className="block h-full rounded-sm bg-[var(--chart-other)]"
                  style={{ width: `${(item.value / largest) * 100}%` }}
                />
              </span>
              <span className="text-right font-semibold tabular-nums">
                {item.value}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
