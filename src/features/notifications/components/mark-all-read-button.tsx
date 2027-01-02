"use client";

import { FiCheckCircle } from "react-icons/fi";
import { useMarkAllNotificationsRead } from "@/features/notifications/hooks/use-mark-all-notifications-read";

interface MarkAllReadButtonProps {
  unreadCount: number | undefined;
  compact?: boolean;
}
export function MarkAllReadButton({
  unreadCount,
  compact = false,
}: MarkAllReadButtonProps) {
  const mutation = useMarkAllNotificationsRead();
  return (
    <button
      type="button"
      onClick={() => mutation.mutate()}
      disabled={!unreadCount || mutation.isPending}
      className={`inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-45 ${compact ? "h-9 px-3" : "h-10 px-4"}`}
    >
      <FiCheckCircle aria-hidden="true" />
      {mutation.isPending ? "Updating…" : "Mark all read"}
    </button>
  );
}
