"use client";

import { markAllNotificationsRead } from "@/features/notifications/api/notifications.api";
import { useReadMutation } from "@/features/notifications/hooks/use-read-mutation";

export const useMarkAllNotificationsRead = () =>
  useReadMutation({
    send: () => markAllNotificationsRead(),
    apply: ({ readAt }, item) => (item.readAt ? item : { ...item, readAt }),
    success: "All notifications marked as read.",
    failure: "Notifications could not be updated.",
  });
