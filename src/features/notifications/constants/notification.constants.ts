import type { NotificationFilter } from "@/features/notifications/types/notification.types";
export interface NotificationFilterOption {
  value: NotificationFilter;
  label: string;
}
/** Only events that the server produces. Stored records of other types stay under "All". */
export const NOTIFICATION_FILTER_OPTIONS: readonly NotificationFilterOption[] =
  [
    { value: "all", label: "All notifications" },
    { value: "unread", label: "Unread" },
    { value: "analysis_completed", label: "Completed analyses" },
    { value: "analysis_failed", label: "Failed analyses" },
    { value: "report_ready", label: "Reports" },
  ] as const;
export const NOTIFICATIONS_PAGE_SIZE = 10;
export const NOTIFICATIONS_DROPDOWN_SIZE = 6;
