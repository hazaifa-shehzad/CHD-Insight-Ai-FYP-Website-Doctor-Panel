export function FeedbackFormSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading feedback form">
      <div className="h-44 animate-pulse rounded-xl bg-muted" />
      <div className="h-72 animate-pulse rounded-xl bg-muted" />
      <span className="sr-only">Loading feedback form</span>
    </div>
  );
}
