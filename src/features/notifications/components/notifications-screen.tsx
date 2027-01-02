"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
} from "react-icons/fi";
import { MarkAllReadButton } from "@/features/notifications/components/mark-all-read-button";
import { NotificationFilters } from "@/features/notifications/components/notification-filters";
import { NotificationList } from "@/features/notifications/components/notification-list";
import { NotificationsSkeleton } from "@/features/notifications/components/notifications-skeleton";
import { NOTIFICATIONS_PAGE_SIZE } from "@/features/notifications/constants/notification.constants";
import { useMarkNotificationRead } from "@/features/notifications/hooks/use-mark-notification-read";
import { useNotifications } from "@/features/notifications/hooks/use-notifications";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/use-unread-notification-count";
import type {
  Notification,
  NotificationFilter,
} from "@/features/notifications/types/notification.types";

export function NotificationsScreen() {
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const [page, setPage] = useState(1);
  const reduce = useReducedMotion();
  const notifications = useNotifications({
    filter,
    page,
    pageSize: NOTIFICATIONS_PAGE_SIZE,
  });
  const unread = useUnreadNotificationCount().data;
  const markRead = useMarkNotificationRead();
  // Reading notifications can empty the last page of a filtered list.
  const pages = Math.max(1, notifications.data?.totalPages ?? page);
  if (!notifications.isPlaceholderData && page > pages) setPage(pages);
  const handleFilterChange = (nextFilter: NotificationFilter) => {
    setFilter(nextFilter);
    setPage(1);
  };
  const handleOpen = (notification: Notification) => {
    if (!notification.readAt) markRead.mutate(notification.id);
  };
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-5"
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Finished analyses, failed analyses and new reports in one place.
          </p>
        </div>
        <MarkAllReadButton unreadCount={unread} />
      </header>
      <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <NotificationFilters value={filter} onChange={handleFilterChange} />
          {unread === undefined ? null : (
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{unread}</span>{" "}
              unread
            </p>
          )}
        </div>
        {notifications.isLoading ? <NotificationsSkeleton /> : null}
        {notifications.isError && notifications.data ? (
          <p
            role="alert"
            className="border-b border-border px-4 py-3 text-sm text-destructive"
          >
            The list could not be updated. It may be out of date.
          </p>
        ) : null}
        {notifications.isError && !notifications.data ? (
          <div className="px-6 py-14 text-center" role="alert">
            <FiAlertCircle
              className="mx-auto size-8 text-destructive"
              aria-hidden="true"
            />
            <h2 className="mt-3 font-semibold text-foreground">
              Unable to load notifications
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your notification feed could not be retrieved.
            </p>
            <button
              type="button"
              onClick={() => notifications.refetch()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FiRefreshCw aria-hidden="true" /> Retry
            </button>
          </div>
        ) : null}
        {notifications.data ? (
          <>
            <div
              className={
                notifications.isFetching && !notifications.isLoading
                  ? "opacity-60"
                  : undefined
              }
            >
              <NotificationList
                filtered={filter !== "all"}
                markingNotificationId={
                  markRead.isPending ? markRead.variables : undefined
                }
                notifications={notifications.data.items}
                onMarkRead={(notification) => markRead.mutate(notification.id)}
                onOpen={handleOpen}
              />
            </div>
            {notifications.data.totalItems > 0 ? (
              <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {notifications.data.page} of{" "}
                  {notifications.data.totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    disabled={
                      notifications.data.page <= 1 || notifications.isFetching
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FiChevronLeft aria-hidden="true" /> Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={
                      notifications.data.page >=
                        notifications.data.totalPages ||
                      notifications.isFetching
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next <FiChevronRight aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </section>
    </motion.div>
  );
}
