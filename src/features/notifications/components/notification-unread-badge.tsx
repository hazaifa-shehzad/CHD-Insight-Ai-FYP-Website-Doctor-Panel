interface NotificationUnreadBadgeProps {
  count: number | undefined;
  className?: string;
}

export function NotificationUnreadBadge({
  count,
  className = "",
}: NotificationUnreadBadgeProps) {
  if (!count) return null;
  return (
    <span
      className={`inline-flex min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 py-0.5 text-[10px] font-bold leading-none text-destructive-foreground ${className}`}
      aria-label={`${count} unread notification${count === 1 ? "" : "s"}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
