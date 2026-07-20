export function CasesTableSkeleton() {
  return (
    <div
      aria-label="Loading cases"
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-border bg-card"
      role="status"
    >
      <div className="hidden border-b border-border bg-muted/40 px-5 py-4 md:grid md:grid-cols-6 md:gap-4">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            className="h-3 animate-pulse rounded bg-muted"
            key={`header-${index}`}
          />
        ))}
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 7 }, (_, rowIndex) => (
          <div
            className="grid gap-3 p-4 md:grid-cols-6 md:items-center md:gap-4 md:px-5"
            key={`row-${rowIndex}`}
          >
            {Array.from({ length: 6 }, (_, cellIndex) => (
              <div
                className={`animate-pulse rounded bg-muted ${
                  cellIndex === 0 ? "h-5 w-28" : "h-4 w-full"
                }`}
                key={`cell-${rowIndex}-${cellIndex}`}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Cases are loading.</span>
    </div>
  );
}
