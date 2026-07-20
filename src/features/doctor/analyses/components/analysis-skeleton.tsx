export function AnalysisSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading analysis information" role="status">
      <span className="sr-only">Loading analysis information…</span>
      <div className="space-y-3">
        <div className="h-4 w-32 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-9 w-full max-w-md animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <div className="h-5 w-full max-w-2xl animate-pulse rounded bg-muted motion-reduce:animate-none" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {[0, 1].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="h-6 w-48 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[0, 1, 2, 3].map((field) => (
                <div
                  key={field}
                  className="h-20 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-xl border border-border bg-card motion-reduce:animate-none" />
    </div>
  );
}
