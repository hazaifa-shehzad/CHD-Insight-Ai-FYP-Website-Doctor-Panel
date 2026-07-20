"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { markAllNotificationsRead } from "@/features/notifications/api/notifications.api";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";
import type { NotificationsResponse } from "@/features/notifications/types/notification.types";

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: ({ readAt }) => {
      queryClient.setQueriesData<NotificationsResponse>({ queryKey: notificationQueryKeys.lists() }, (current) => current ? { ...current, unreadCount: 0, items: current.items.map((item) => ({ ...item, readAt: item.readAt ?? readAt })) } : current);
      queryClient.setQueryData(notificationQueryKeys.unreadCount(), 0);
      toast.success("All notifications marked as read.");
    },
    onError: () => toast.error("Notifications could not be updated."),
  });
};
