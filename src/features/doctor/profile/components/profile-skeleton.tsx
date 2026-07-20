export function ProfileSkeleton() {
  return (
    <div className="grid gap-5 xl:grid-cols-[20rem_minmax(0,1fr)]" role="status" aria-label="Loading doctor profile">
      <div className="h-[31rem] animate-pulse rounded-xl bg-muted" />
      <div className="space-y-5"><div className="h-[34rem] animate-pulse rounded-xl bg-muted" /><div className="h-72 animate-pulse rounded-xl bg-muted" /><div className="h-80 animate-pulse rounded-xl bg-muted" /></div>
      <span className="sr-only">Loading doctor profile</span>
    </div>
  );
}
