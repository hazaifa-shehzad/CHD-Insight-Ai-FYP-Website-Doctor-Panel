export function ResultSkeleton() {
  return (
    <div
      className="space-y-6"
      aria-label="Loading analysis result"
      role="status"
    >
      <span className="sr-only">Loading analysis result…</span>
      <div className="space-y-3">
        <div className="h-4 w-36 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-9 w-full max-w-lg animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-5 w-72 animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6">
          <div className="h-52 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
        </div>
        <div className="space-y-6">
          <div className="h-44 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
          <div className="h-72 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
