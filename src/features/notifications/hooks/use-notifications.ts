"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNotifications } from "@/features/notifications/api/notifications.api";
import type { NotificationsQuery } from "@/features/notifications/types/notification.types";

export const notificationQueryKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationQueryKeys.all, "list"] as const,
  list: (query: NotificationsQuery) => [...notificationQueryKeys.lists(), query] as const,
  unreadCount: () => [...notificationQueryKeys.all, "unread-count"] as const,
};

export const useNotifications = (query: NotificationsQuery) =>
  useQuery({ queryKey: notificationQueryKeys.list(query), queryFn: () => getNotifications(query), placeholderData: keepPreviousData, refetchInterval: 60_000 });
