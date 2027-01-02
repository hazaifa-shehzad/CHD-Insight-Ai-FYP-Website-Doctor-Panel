"use client";

import { markNotificationRead } from "@/features/notifications/api/notifications.api";
import { useReadMutation } from "@/features/notifications/hooks/use-read-mutation";

export const useMarkNotificationRead = () =>
  useReadMutation({
    send: markNotificationRead,
    apply: (updated, item) => (item.id === updated.id ? updated : item),
    failure: "Notification could not be marked as read.",
  });
