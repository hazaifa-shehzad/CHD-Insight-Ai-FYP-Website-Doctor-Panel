import axios from "axios";
import type { Notification, NotificationsQuery, NotificationsResponse } from "@/features/notifications/types/notification.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const wait = (duration: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, duration));

let mockNotifications: Notification[] = [
  { id: "notification-001", type: "analysis_completed", title: "Analysis completed", message: "AI analysis for case CHD-2026-1048 is ready for clinical review.", createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(), readAt: null, caseId: "case-001", reportId: null, metadata: { caseReference: "CHD-2026-1048" } },
  { id: "notification-002", type: "feedback_requested", title: "Clinical feedback requested", message: "Please review the completed result for case CHD-2026-1047.", createdAt: new Date(Date.now() - 42 * 60 * 1000).toISOString(), readAt: null, caseId: "case-002", reportId: null, metadata: { caseReference: "CHD-2026-1047" } },
  { id: "notification-003", type: "report_ready", title: "Clinical report ready", message: "The protected PDF report for CHD-2026-1045 has been generated.", createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), readAt: null, caseId: "case-004", reportId: "report-0033", metadata: { caseReference: "CHD-2026-1045" } },
  { id: "notification-004", type: "security_alert", title: "New sign-in detected", message: "A new session was created from Chrome on Windows 11.", createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), readAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), caseId: null, reportId: null, metadata: { location: "Islamabad, Pakistan" } },
  { id: "notification-005", type: "analysis_failed", title: "Analysis needs attention", message: "The analysis for CHD-2026-1042 could not be completed. Review the case inputs before retrying.", createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), readAt: null, caseId: "case-007", reportId: null, metadata: { caseReference: "CHD-2026-1042" } },
  { id: "notification-006", type: "system", title: "Scheduled maintenance notice", message: "The AI service may be briefly unavailable during the planned maintenance window.", createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), readAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(), caseId: null, reportId: null, metadata: {} },
  ...Array.from({ length: 16 }, (_, index): Notification => {
    const sequence = index + 7;
    const type = index % 4 === 0 ? "analysis_completed" : index % 4 === 1 ? "report_ready" : index % 4 === 2 ? "feedback_requested" : "system";
    const caseReference = `CHD-2026-${String(1049 + sequence).padStart(4, "0")}`;
    return {
      id: `notification-${String(sequence).padStart(3, "0")}`,
      type,
      title: type === "analysis_completed" ? "Analysis completed" : type === "report_ready" ? "Report ready" : type === "feedback_requested" ? "Clinical feedback requested" : "Workflow update",
      message: type === "system" ? "A case workflow status was updated in the doctor portal." : `An update is available for anonymized case ${caseReference}.`,
      createdAt: new Date(Date.now() - (sequence + 1) * 24 * 60 * 60 * 1000).toISOString(),
      readAt: sequence % 3 === 0 ? null : new Date(Date.now() - sequence * 24 * 60 * 60 * 1000).toISOString(),
      caseId: type === "system" ? null : `case-${String(sequence).padStart(4, "0")}`,
      reportId: type === "report_ready" ? `report-${String(sequence).padStart(4, "0")}` : null,
      metadata: type === "system" ? {} : { caseReference },
    };
  }),
];

const getUnreadCount = (): number => mockNotifications.reduce((count, item) => count + (item.readAt ? 0 : 1), 0);

export const getNotifications = async (query: NotificationsQuery): Promise<NotificationsResponse> => {
  if (USE_MOCK_API) {
    await wait(350);
    const filtered = mockNotifications.filter((item) => query.filter === "all" || (query.filter === "unread" ? item.readAt === null : item.type === query.filter)).sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));
    const page = Math.min(query.page, totalPages);
    const start = (page - 1) * query.pageSize;
    return { items: filtered.slice(start, start + query.pageSize).map((item) => ({ ...item })), page, pageSize: query.pageSize, totalItems, totalPages, unreadCount: getUnreadCount() };
  }
  const response = await axios.get<NotificationsResponse>(`${API_BASE_URL}/notifications`, { params: query, withCredentials: true });
  return response.data;
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  if (USE_MOCK_API) { await wait(180); return getUnreadCount(); }
  const response = await axios.get<{ count: number }>(`${API_BASE_URL}/notifications/unread-count`, { withCredentials: true });
  return response.data.count;
};

export const markNotificationRead = async (notificationId: string): Promise<Notification> => {
  if (USE_MOCK_API) {
    await wait(180);
    const found = mockNotifications.find((item) => item.id === notificationId);
    if (!found) throw new Error("Notification not found.");
    const updated: Notification = found.readAt ? found : { ...found, readAt: new Date().toISOString() };
    mockNotifications = mockNotifications.map((item) => item.id === notificationId ? updated : item);
    return { ...updated };
  }
  const response = await axios.patch<Notification>(`${API_BASE_URL}/notifications/${notificationId}/read`, {}, { withCredentials: true });
  return response.data;
};

export const markAllNotificationsRead = async (): Promise<{ readAt: string }> => {
  if (USE_MOCK_API) {
    await wait(250);
    const readAt = new Date().toISOString();
    mockNotifications = mockNotifications.map((item) => ({ ...item, readAt: item.readAt ?? readAt }));
    return { readAt };
  }
  const response = await axios.patch<{ readAt: string }>(`${API_BASE_URL}/notifications/read-all`, {}, { withCredentials: true });
  return response.data;
};
