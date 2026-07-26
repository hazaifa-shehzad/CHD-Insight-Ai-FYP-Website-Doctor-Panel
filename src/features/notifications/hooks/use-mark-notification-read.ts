"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { markNotificationRead } from "@/features/notifications/api/notifications.api";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";
import type { NotificationsResponse } from "@/features/notifications/types/notification.types";
import { toast } from "sonner";

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (updated) => {
      queryClient.setQueriesData<NotificationsResponse>({ queryKey: notificationQueryKeys.lists() }, (current) => {
        if (!current) return current;
        const wasUnread = current.items.some((item) => item.id === updated.id && item.readAt === null);
        return { ...current, items: current.items.map((item) => item.id === updated.id ? updated : item), unreadCount: wasUnread ? Math.max(0, current.unreadCount - 1) : current.unreadCount };
      });
      queryClient.setQueryData<number>(notificationQueryKeys.unreadCount(), (current) => Math.max(0, (current ?? 1) - 1));
    },
    onError: () => toast.error("Notification could not be marked as read."),
  });
};
