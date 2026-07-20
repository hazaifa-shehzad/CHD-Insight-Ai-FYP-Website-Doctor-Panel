"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { FiBell, FiExternalLink } from "react-icons/fi";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import { NotificationList } from "@/features/notifications/components/notification-list";
import { NotificationUnreadBadge } from "@/features/notifications/components/notification-unread-badge";
import { NotificationsSkeleton } from "@/features/notifications/components/notifications-skeleton";
import { NOTIFICATIONS_DROPDOWN_SIZE } from "@/features/notifications/constants/notification.constants";
import { useMarkNotificationRead } from "@/features/notifications/hooks/use-mark-notification-read";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/use-unread-notification-count";
import type { Notification } from "@/features/notifications/types/notification.types";

export function NotificationDropdown() {
  const notifications = useNotifications({ filter: "all", page: 1, pageSize: NOTIFICATIONS_DROPDOWN_SIZE });
  const unreadCount = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const count = unreadCount.data ?? notifications.data?.unreadCount ?? 0;
  const handleOpen = (notification: Notification) => { if (!notification.readAt) markRead.mutate(notification.id); };
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild><button type="button" aria-label="Open notifications" className="relative hidden size-10 items-center md:inline-flex justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><FiBell className="size-5" aria-hidden="true" /><NotificationUnreadBadge count={count} className="absolute -right-1.5 -top-1.5" /></button></DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content sideOffset={8} align="end" collisionPadding={12} className="z-50 hidden w-[24rem] overflow-hidden rounded-xl border border-border bg-card shadow-xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in md:block">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3"><div><h2 className="font-semibold text-card-foreground">Notifications</h2><p className="text-xs text-muted-foreground">{count} unread</p></div><MarkAllReadButton unreadCount={count} compact /></div>
          <div className="max-h-[28rem] overflow-y-auto">{notifications.isLoading ? <NotificationsSkeleton compact /> : null}{notifications.data ? <NotificationList notifications={notifications.data.items} onOpen={handleOpen} compact /> : null}{notifications.isError ? <div className="px-5 py-10 text-center"><p className="text-sm font-semibold text-foreground">Notifications are unavailable</p><button type="button" onClick={() => notifications.refetch()} className="mt-3 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Try again</button></div> : null}</div>
          <DropdownMenu.Item asChild><Link href="/doctor/notifications" className="flex h-11 items-center justify-center gap-2 border-t border-border text-sm font-semibold text-primary outline-none transition hover:bg-muted focus:bg-muted">View all notifications <FiExternalLink aria-hidden="true" /></Link></DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
