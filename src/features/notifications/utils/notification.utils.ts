import type {
  Notification,
  NotificationFilter,
  NotificationType,
} from "@/features/notifications/types/notification.types";

export const isNotificationUnread = (notification: Notification): boolean =>
  notification.readAt === null;
export const formatNotificationTime = (value: string): string => {
  const date = new Date(value);
  const differenceMs = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (differenceMs < minute) return "Just now";
  if (differenceMs < hour) return `${Math.floor(differenceMs / minute)}m ago`;
  if (differenceMs < day) return `${Math.floor(differenceMs / hour)}h ago`;
  if (differenceMs < 7 * day) return `${Math.floor(differenceMs / day)}d ago`;
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
};
export const isNotificationType = (value: string): value is NotificationType =>
  [
    "analysis_completed",
    "analysis_failed",
    "feedback_requested",
    "report_ready",
    "security_alert",
    "system",
  ].includes(value);
export const isNotificationFilter = (
  value: string,
): value is NotificationFilter =>
  value === "all" || value === "unread" || isNotificationType(value);
export const getNotificationAriaLabel = (notification: Notification): string =>
  [
    `${notification.readAt ? "Read" : "Unread"}: ${notification.title}`,
    notification.metadata.caseReference,
  ]
    .filter(Boolean)
    .join(", ");
