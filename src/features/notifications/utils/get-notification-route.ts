import { getAnalysisResultHref } from "@/features/analyses/utils/analysis-status.utils";
import type { Notification } from "@/features/notifications/types/notification.types";

/** Always a page of this portal, built from checked identifiers and never from text. */
export const getNotificationRoute = ({
  type,
  caseId,
  reportId,
  analysisId,
}: Notification): string => {
  switch (type) {
    case "analysis_completed":
    case "analysis_failed":
      if (analysisId) return getAnalysisResultHref(analysisId);
      // An older message does not say which attempt it meant, so the doctor chooses.
      return caseId ? `/doctor/cases/${caseId}/analysis` : "/doctor/history";
    case "feedback_requested":
      if (!caseId) return "/doctor/history";
      return `/doctor/cases/${caseId}/feedback${analysisId ? `?analysis=${analysisId}` : ""}`;
    case "report_ready":
      return reportId ? `/doctor/reports/${reportId}` : "/doctor/reports";
    case "security_alert":
      return "/doctor/profile";
    case "system":
      return "/doctor/notifications";
  }
};
