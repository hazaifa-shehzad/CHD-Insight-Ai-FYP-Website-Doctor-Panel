"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { FiBell, FiX } from "react-icons/fi";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import { NotificationList } from "@/features/notifications/components/notification-list";
import { NotificationUnreadBadge } from "@/features/notifications/components/notification-unread-badge";
import { NotificationsSkeleton } from "@/features/notifications/components/notifications-skeleton";
import { NOTIFICATIONS_DROPDOWN_SIZE } from "@/features/notifications/constants/notification.constants";
import { useMarkNotificationRead } from "@/features/notifications/hooks/use-mark-notification-read";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/use-unread-notification-count";
import type { Notification } from "@/features/notifications/types/notification.types";

export function MobileNotificationDrawer() {
  const notifications = useNotifications({ filter: "all", page: 1, pageSize: NOTIFICATIONS_DROPDOWN_SIZE });
  const unreadCount = useUnreadNotificationCount();
  const markRead = useMarkNotificationRead();
  const count = unreadCount.data ?? notifications.data?.unreadCount ?? 0;
  const handleOpen = (notification: Notification) => { if (!notification.readAt) markRead.mutate(notification.id); };
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild><button type="button" aria-label="Open notifications" className="relative inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"><FiBell className="size-5" aria-hidden="true" /><NotificationUnreadBadge count={count} className="absolute -right-1.5 -top-1.5" /></button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[88dvh] overflow-hidden rounded-t-2xl border border-b-0 border-border bg-card shadow-xl focus:outline-none data-[state=closed]:animate-out data-[state=open]:animate-in">
          <div className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-muted" aria-hidden="true" />
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3"><div><Dialog.Title className="font-semibold text-card-foreground">Notifications</Dialog.Title><Dialog.Description className="text-xs text-muted-foreground">{count} unread</Dialog.Description></div><div className="flex items-center gap-1"><MarkAllReadButton unreadCount={count} compact /><Dialog.Close asChild><button type="button" aria-label="Close notifications" className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><FiX aria-hidden="true" /></button></Dialog.Close></div></div>
          <div className="max-h-[calc(88dvh-5.5rem)] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">{notifications.isLoading ? <NotificationsSkeleton compact /> : null}{notifications.data ? <NotificationList notifications={notifications.data.items} onOpen={handleOpen} compact /> : null}{notifications.isError ? <div className="px-5 py-12 text-center"><p className="text-sm font-semibold text-foreground">Notifications are unavailable</p><button type="button" onClick={() => notifications.refetch()} className="mt-3 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Try again</button></div> : null}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
