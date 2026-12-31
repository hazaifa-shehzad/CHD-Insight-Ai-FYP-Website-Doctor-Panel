function SkeletonBlock({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted motion-reduce:animate-none ${className}`} />;
}

export function DoctorDashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading doctor dashboard">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <SkeletonBlock className="h-8 w-72 max-w-full" />
          <SkeletonBlock className="h-4 w-48" />
        </div>
        <SkeletonBlock className="h-10 w-64 max-w-full" />
      </div>

      <SkeletonBlock className="h-40" />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(20rem,1fr)]">
        <SkeletonBlock className="h-[25rem]" />
        <div className="space-y-6">
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
        </div>
      </div>

      <SkeletonBlock className="h-52" />
      <SkeletonBlock className="h-[28rem]" />
    </div>
  );
}
