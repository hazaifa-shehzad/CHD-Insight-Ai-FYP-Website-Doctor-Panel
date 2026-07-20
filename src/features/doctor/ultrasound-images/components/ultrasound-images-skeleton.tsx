export function UltrasoundImagesSkeleton() {
  return (
    <div
      className="space-y-6 animate-pulse motion-reduce:animate-none"
      aria-label="Loading ultrasound images"
    >
      <div className="h-48 rounded-xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-xl border border-border bg-card"
          >
            <div className="aspect-[4/3] bg-muted" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 rounded bg-muted" />
              <div className="h-3 w-1/2 rounded bg-muted" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-10 rounded-lg bg-muted" />
                <div className="h-10 rounded-lg bg-muted" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
