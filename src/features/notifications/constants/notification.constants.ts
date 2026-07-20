import type { NotificationFilter } from "@/features/notifications/types/notification.types";
export interface NotificationFilterOption { value: NotificationFilter; label: string }
export const NOTIFICATION_FILTER_OPTIONS: readonly NotificationFilterOption[] = [
  { value: "all", label: "All notifications" },
  { value: "unread", label: "Unread" },
  { value: "analysis_completed", label: "Completed analyses" },
  { value: "analysis_failed", label: "Failed analyses" },
  { value: "feedback_requested", label: "Feedback requests" },
  { value: "report_ready", label: "Reports" },
  { value: "security_alert", label: "Security" },
  { value: "system", label: "System" },
] as const;
export const NOTIFICATIONS_PAGE_SIZE = 10;
export const NOTIFICATIONS_DROPDOWN_SIZE = 6;
