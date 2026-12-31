import axios from "axios";
import { z } from "zod";

import type { Notification, NotificationsQuery, NotificationsResponse } from "@/features/notifications/types/notification.types";
import { checkResponse } from "@/lib/api-response";

const NOTIFICATIONS_URL = `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1"}/notifications`;

const notificationSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  title: z.string(),
  message: z.string(),
  createdAt: z.string(),
  readAt: z.string().nullable(),
});

export const getNotifications = async (query: NotificationsQuery): Promise<NotificationsResponse> => {
  const response = await axios.get<unknown>(NOTIFICATIONS_URL, { params: query, withCredentials: true });
  return checkResponse<NotificationsResponse>(
    response.data,
    z.object({
      items: z.array(notificationSchema),
      page: z.number(),
      pageSize: z.number(),
      totalItems: z.number(),
      totalPages: z.number(),
      unreadCount: z.number(),
    }),
    "The server did not return valid notifications.",
  );
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const response = await axios.get<unknown>(`${NOTIFICATIONS_URL}/unread-count`, { withCredentials: true });
  return checkResponse<{ count: number }>(
    response.data,
    z.object({ count: z.number() }),
    "The server did not return an unread count.",
  ).count;
};

export const markNotificationRead = async (notificationId: string): Promise<Notification> => {
  const response = await axios.patch<unknown>(
    `${NOTIFICATIONS_URL}/${encodeURIComponent(notificationId)}/read`,
    {},
    { withCredentials: true },
  );
  return checkResponse<Notification>(
    response.data,
    notificationSchema,
    "The server did not confirm the change.",
  );
};

export const markAllNotificationsRead = async (): Promise<{ readAt: string }> => {
  const response = await axios.patch<unknown>(`${NOTIFICATIONS_URL}/read-all`, {}, { withCredentials: true });
  return checkResponse<{ readAt: string }>(
    response.data,
    z.object({ readAt: z.string().min(1) }),
    "The server did not confirm the change.",
  );
};
