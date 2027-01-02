"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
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
  const [open, setOpen] = useState(false);
  const notifications = useNotifications(
    { filter: "all", page: 1, pageSize: NOTIFICATIONS_DROPDOWN_SIZE },
    open,
  );
  const markRead = useMarkNotificationRead();
  const count = useUnreadNotificationCount().data;

  const handleOpen = (notification: Notification) => {
    if (!notification.readAt) markRead.mutate(notification.id);
    setOpen(false);
  };

  return (
    <Dialog.Root onOpenChange={setOpen} open={open}>
      <Dialog.Trigger asChild>
        <button
          aria-label="Open notifications"
          className="relative inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
          type="button"
        >
          <FiBell aria-hidden="true" className="size-5" />
          <NotificationUnreadBadge
            className="absolute -right-1.5 -top-1.5"
            count={count}
          />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] w-full overflow-hidden rounded-t-2xl border border-b-0 border-border bg-card shadow-xl focus:outline-none data-[state=closed]:animate-out data-[state=open]:animate-in">
          <div
            aria-hidden="true"
            className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-muted"
          />
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <Dialog.Title className="font-semibold text-card-foreground">
                Notifications
              </Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground">
                {count === undefined
                  ? "Unread count unavailable"
                  : `${count} unread`}
              </Dialog.Description>
            </div>
            <div className="flex items-center gap-1">
              <MarkAllReadButton compact unreadCount={count} />
              <Dialog.Close asChild>
                <button
                  aria-label="Close notifications"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  type="button"
                >
                  <FiX aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
          </div>
          <div className="max-h-[calc(92dvh-5.5rem)] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
            {notifications.isLoading ? <NotificationsSkeleton compact /> : null}
            {notifications.data ? (
              <NotificationList
                compact
                markingNotificationId={
                  markRead.isPending ? markRead.variables : undefined
                }
                notifications={notifications.data.items}
                onMarkRead={(notification) => markRead.mutate(notification.id)}
                onOpen={handleOpen}
              />
            ) : null}
            {notifications.isError ? (
              <div className="px-5 py-12 text-center" role="alert">
                <p className="text-sm font-semibold text-foreground">
                  {notifications.data
                    ? "Notifications could not be updated"
                    : "Notifications are unavailable"}
                </p>
                <button
                  className="mt-3 text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => void notifications.refetch()}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
