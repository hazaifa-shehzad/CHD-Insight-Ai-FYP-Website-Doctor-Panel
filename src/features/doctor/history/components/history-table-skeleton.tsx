export function HistoryTableSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label="Loading case history">
      <div className="h-32 animate-pulse rounded-xl bg-muted" />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="h-12 animate-pulse border-b border-border bg-muted" />
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="grid h-16 grid-cols-6 gap-4 border-b border-border/60 px-4 py-3 last:border-0">
            {Array.from({ length: 6 }, (__, cellIndex) => <div key={cellIndex} className="h-4 animate-pulse rounded bg-muted" />)}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading case history</span>
    </div>
  );
}
