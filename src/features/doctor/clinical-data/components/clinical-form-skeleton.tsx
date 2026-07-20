export function ClinicalFormSkeleton() {
  return (
    <div
      className="grid animate-pulse gap-6 lg:grid-cols-[16rem_minmax(0,1fr)_17rem] motion-reduce:animate-none"
      aria-label="Loading clinical form"
    >
      <div className="h-80 rounded-xl bg-muted" />
      <div className="space-y-6">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="h-5 w-48 rounded bg-muted" />
            <div className="mt-3 h-4 w-3/4 rounded bg-muted" />
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {[0, 1, 2, 3].map((field) => (
                <div key={field} className="space-y-2">
                  <div className="h-4 w-28 rounded bg-muted" />
                  <div className="h-11 rounded-lg bg-muted" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="h-64 rounded-xl bg-muted" />
    </div>
  );
}
