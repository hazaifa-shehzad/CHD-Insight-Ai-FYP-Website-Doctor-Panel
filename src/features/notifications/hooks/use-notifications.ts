"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getNotifications } from "@/features/notifications/api/notifications.api";
import type { NotificationsQuery } from "@/features/notifications/types/notification.types";

export const notificationQueryKeys = {
  all: ["notifications"] as const,
  lists: () => [...notificationQueryKeys.all, "list"] as const,
  list: (query: NotificationsQuery) =>
    [...notificationQueryKeys.lists(), query] as const,
  unreadCount: () => [...notificationQueryKeys.all, "unread-count"] as const,
};

/** A closed menu reads nothing. An open one is read again each time. */
export const useNotifications = (query: NotificationsQuery, enabled = true) =>
  useQuery({
    queryKey: notificationQueryKeys.list(query),
    queryFn: ({ signal }) => getNotifications(query, signal),
    enabled,
    staleTime: 0,
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    networkMode: "always",
  });
