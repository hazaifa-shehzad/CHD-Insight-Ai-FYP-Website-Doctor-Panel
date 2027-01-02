import { FiBellOff } from "react-icons/fi";

interface NotificationEmptyStateProps {
  compact?: boolean;
  /** True when a filter hides other notifications. */ filtered?: boolean;
}
export function NotificationEmptyState({
  compact = false,
  filtered = false,
}: NotificationEmptyStateProps) {
  return (
    <div className={`text-center ${compact ? "px-5 py-10" : "px-6 py-16"}`}>
      <FiBellOff
        className="mx-auto size-8 text-muted-foreground"
        aria-hidden="true"
      />
      <h2 className="mt-3 font-semibold text-foreground">
        {filtered ? "No notifications match this filter" : "No notifications"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {filtered
          ? "Choose another filter to see the rest."
          : "Finished analyses and new reports will appear here."}
      </p>
    </div>
  );
}
