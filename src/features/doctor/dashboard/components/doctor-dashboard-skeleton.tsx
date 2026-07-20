function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted motion-reduce:animate-none ${className}`} />;
}

export function DoctorDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading doctor dashboard">
      <div className="flex flex-col gap-4 border-b border-border pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="h-8 w-72 max-w-full" />
          <SkeletonBlock className="h-4 w-[32rem] max-w-full" />
        </div>
        <SkeletonBlock className="h-10 w-64 max-w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-xl border border-border bg-card p-5">
            <div className="flex justify-between gap-4">
              <div className="flex-1 space-y-3">
                <SkeletonBlock className="h-4 w-24" />
                <SkeletonBlock className="h-8 w-20" />
              </div>
              <SkeletonBlock className="size-10" />
            </div>
            <SkeletonBlock className="mt-5 h-3 w-full" />
            <SkeletonBlock className="mt-2 h-3 w-3/4" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(18rem,0.8fr)]">
        <SkeletonBlock className="h-[25rem]" />
        <div className="space-y-6">
          <SkeletonBlock className="h-72" />
          <SkeletonBlock className="h-72" />
        </div>
      </div>

      <SkeletonBlock className="h-[28rem]" />
    </div>
  );
}
