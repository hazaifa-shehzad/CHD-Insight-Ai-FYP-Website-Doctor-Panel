export function ResultSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-label="Loading analysis result"
      role="status"
    >
      <span className="sr-only">Loading analysis result…</span>
      <div className="space-y-3">
        <div className="h-9 w-64 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-6 w-72 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="h-80 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
      <div className="h-36 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
      <div className="h-16 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
    </div>
  );
}
