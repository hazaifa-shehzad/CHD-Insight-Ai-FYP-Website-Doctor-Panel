interface NotificationsSkeletonProps { compact?: boolean }
export function NotificationsSkeleton({ compact = false }: NotificationsSkeletonProps) {
  return <div className="divide-y divide-border" role="status" aria-label="Loading notifications">{Array.from({ length: compact ? 5 : 8 }, (_, index) => <div key={index} className={`flex gap-3 ${compact ? "p-3" : "p-5"}`}><div className="size-10 shrink-0 animate-pulse rounded-lg bg-muted" /><div className="flex-1 space-y-2"><div className="h-4 w-2/5 animate-pulse rounded bg-muted" /><div className="h-3 w-full animate-pulse rounded bg-muted" /><div className="h-3 w-1/4 animate-pulse rounded bg-muted" /></div></div>)}<span className="sr-only">Loading notifications</span></div>;
}
