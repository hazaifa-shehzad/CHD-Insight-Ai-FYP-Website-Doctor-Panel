export function ExplainabilitySkeleton() {
  return (
    <div
      className="space-y-6"
      aria-label="Loading explainability data"
      aria-busy="true"
    >
      <div className="h-48 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
      <div className="h-[420px] animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="h-80 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      </div>
      <div className="h-96 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
    </div>
  );
}
