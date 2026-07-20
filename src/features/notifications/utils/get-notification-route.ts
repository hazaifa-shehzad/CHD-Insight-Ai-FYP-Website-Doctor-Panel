import type { Notification } from "@/features/notifications/types/notification.types";

export const getNotificationRoute = (notification: Notification): string => {
  switch (notification.type) {
    case "analysis_completed": return notification.caseId ? `/doctor/cases/${notification.caseId}/result` : "/doctor/history";
    case "analysis_failed": return notification.caseId ? `/doctor/cases/${notification.caseId}/analysis` : "/doctor/history";
    case "feedback_requested": return notification.caseId ? `/doctor/cases/${notification.caseId}/feedback` : "/doctor/history";
    case "report_ready": return notification.reportId ? `/doctor/reports/${encodeURIComponent(notification.reportId)}` : "/doctor/reports";
    case "security_alert": return "/doctor/profile";
    case "system": return "/doctor/notifications";
  }
};
