"use client";

import { useQuery } from "@tanstack/react-query";
import { getUnreadNotificationCount } from "@/features/notifications/api/notifications.api";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";

/** The count of the server. It is undefined, never zero, until the server has answered. */
export const useUnreadNotificationCount = () =>
  useQuery({
    queryKey: notificationQueryKeys.unreadCount(),
    queryFn: ({ signal }) => getUnreadNotificationCount(signal),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    networkMode: "always",
  });
