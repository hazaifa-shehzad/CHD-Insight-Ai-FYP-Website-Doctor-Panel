import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import type {
  Notification,
  NotificationsQuery,
  NotificationsResponse,
} from "@/features/notifications/types/notification.types";
import { checkResponse } from "@/lib/api-response";

const NOTIFICATIONS_URL = "/notifications";

const count = z.number().int().nonnegative();
const moment = z.iso.datetime({ offset: true });
// Links are built from these identifiers, so only real ones are accepted.
const notificationSchema = z.object({
  id: z.uuid(),
  type: z.enum([
    "analysis_completed",
    "analysis_failed",
    "feedback_requested",
    "report_ready",
    "security_alert",
    "system",
  ]),
  title: z.string(),
  message: z.string(),
  createdAt: moment,
  readAt: moment.nullable(),
  caseId: z.uuid().nullable(),
  reportId: z.uuid().nullable(),
  analysisId: z.uuid().nullish(),
  metadata: z.record(z.string(), z.string()),
});

export const getNotifications = async (
  query: NotificationsQuery,
  signal?: AbortSignal,
): Promise<NotificationsResponse> => {
  const response = await apiClient.get<unknown>(NOTIFICATIONS_URL, {
    params: query,
    signal,
  });
  return checkResponse<NotificationsResponse>(
    response.data,
    z.object({
      items: z.array(notificationSchema),
      page: count,
      pageSize: count,
      totalItems: count,
      totalPages: count,
      unreadCount: count,
    }),
    "The server did not return valid notifications.",
  );
};

export const getUnreadNotificationCount = async (
  signal?: AbortSignal,
): Promise<number> => {
  const response = await apiClient.get<unknown>(
    `${NOTIFICATIONS_URL}/unread-count`,
    { signal },
  );
  return checkResponse<{ count: number }>(
    response.data,
    z.object({ count }),
    "The server did not return an unread count.",
  ).count;
};

export const markNotificationRead = async (
  notificationId: string,
): Promise<Notification> => {
  const response = await apiClient.patch<unknown>(
    `${NOTIFICATIONS_URL}/${encodeURIComponent(notificationId)}/read`,
    {},
  );
  return checkResponse<Notification>(
    response.data,
    notificationSchema.refine(
      ({ id, readAt }) => id === notificationId && readAt !== null,
    ),
    "The server did not confirm the change.",
  );
};

export const markAllNotificationsRead = async (): Promise<{
  readAt: string;
}> => {
  const response = await apiClient.patch<unknown>(
    `${NOTIFICATIONS_URL}/read-all`,
    {},
  );
  return checkResponse<{ readAt: string }>(
    response.data,
    z.object({ readAt: moment }),
    "The server did not confirm the change.",
  );
};
