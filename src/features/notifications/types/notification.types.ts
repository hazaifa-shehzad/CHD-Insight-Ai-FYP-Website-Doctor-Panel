export type NotificationType =
  | "analysis_completed"
  | "analysis_failed"
  | "feedback_requested"
  | "report_ready"
  | "security_alert"
  | "system";
export type NotificationFilter = "all" | "unread" | NotificationType;

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
  caseId: string | null;
  reportId: string | null;
  /** Null for other types, and for records from before this was stored. */
  analysisId?: string | null;
  metadata: Readonly<Record<string, string>>;
}
export interface NotificationsQuery {
  filter: NotificationFilter;
  page: number;
  pageSize: number;
}
export interface NotificationsResponse {
  items: Notification[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  unreadCount: number;
}
