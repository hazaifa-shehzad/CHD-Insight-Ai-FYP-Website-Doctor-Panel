export function CaseDetailsSkeleton() {
  return (
    <div aria-label="Loading case details" aria-live="polite" role="status">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            <div className="h-8 w-72 max-w-full animate-pulse rounded bg-muted" />
          </div>
          <div className="h-10 w-32 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              className="h-28 animate-pulse rounded-xl border border-border bg-muted/60"
              key={index}
            />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.6fr)]">
          <div className="h-96 animate-pulse rounded-xl border border-border bg-muted/60" />
          <div className="h-96 animate-pulse rounded-xl border border-border bg-muted/60" />
        </div>
      </div>
      <span className="sr-only">Case details are loading.</span>
    </div>
  );
}
