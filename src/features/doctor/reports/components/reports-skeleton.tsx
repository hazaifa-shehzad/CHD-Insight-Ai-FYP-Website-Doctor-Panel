export function ReportsSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading reports" aria-busy="true">
      <div className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      <div className="h-20 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      <div className="h-[460px] animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
    </div>
  );
}
