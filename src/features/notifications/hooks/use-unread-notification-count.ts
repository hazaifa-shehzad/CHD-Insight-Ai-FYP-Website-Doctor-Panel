"use client";

import { useQuery } from "@tanstack/react-query";
import { getUnreadNotificationCount } from "@/features/notifications/api/notifications.api";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";

export const useUnreadNotificationCount = () =>
  useQuery({ queryKey: notificationQueryKeys.unreadCount(), queryFn: getUnreadNotificationCount, refetchInterval: 60_000 });
