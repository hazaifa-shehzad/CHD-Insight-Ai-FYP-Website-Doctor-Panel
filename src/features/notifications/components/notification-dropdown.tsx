"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { useState } from "react";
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
    <DropdownMenu.Root onOpenChange={setOpen} open={open}>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="Open notifications"
          className="relative hidden size-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
          type="button"
        >
          <FiBell aria-hidden="true" className="size-5" />
          <NotificationUnreadBadge
            className="absolute -right-1.5 -top-1.5"
            count={count}
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          className="z-50 hidden w-[24rem] overflow-hidden rounded-xl border border-border bg-card shadow-xl outline-none data-[state=closed]:animate-out data-[state=open]:animate-in md:block"
          collisionPadding={12}
          sideOffset={8}
        >
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
            <div>
              <h2 className="font-semibold text-card-foreground">
                Notifications
              </h2>
              <p className="text-xs text-muted-foreground">
                {count === undefined
                  ? "Unread count unavailable"
                  : `${count} unread`}
              </p>
            </div>
            <MarkAllReadButton compact unreadCount={count} />
          </div>
          <div className="max-h-[28rem] overflow-y-auto">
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
              <div className="px-5 py-10 text-center" role="alert">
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
          <DropdownMenu.Item asChild>
            <Link
              className="flex h-11 items-center justify-center gap-2 border-t border-border text-sm font-semibold text-primary outline-none transition hover:bg-muted focus:bg-muted"
              href="/doctor/notifications"
            >
              View all notifications
              <FiExternalLink aria-hidden="true" />
            </Link>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
