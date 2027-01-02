export function ClinicalFormSkeleton() {
  return (
    <div
      className="grid animate-pulse gap-5 motion-reduce:animate-none xl:grid-cols-[17rem_minmax(0,1fr)]"
      aria-label="Loading clinical form"
      role="status"
    >
      <div className="h-40 rounded-xl bg-muted xl:h-[29rem]" />
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="h-6 w-48 rounded bg-muted" />
        <div className="mt-3 h-4 w-3/4 rounded bg-muted" />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {[0, 1, 2, 3].map((field) => (
            <div key={field} className="space-y-2">
              <div className="h-4 w-28 rounded bg-muted" />
              <div className="h-12 rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
