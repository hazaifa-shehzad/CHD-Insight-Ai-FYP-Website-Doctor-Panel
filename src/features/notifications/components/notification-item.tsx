"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { FiCheck, FiChevronRight } from "react-icons/fi";

import type { CaseStatus } from "@/features/cases/types/case.types";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";
import { NotificationIcon } from "@/features/notifications/components/notification-icon";
import type { Notification } from "@/features/notifications/types/notification.types";
import { getNotificationRoute } from "@/features/notifications/utils/get-notification-route";
import {
  formatNotificationTime,
  getNotificationAriaLabel,
  isNotificationUnread,
} from "@/features/notifications/utils/notification.utils";

interface NotificationItemProps {
  notification: Notification;
  onOpen: (notification: Notification) => void;
  onMarkRead: (notification: Notification) => void;
  compact?: boolean;
  isMarkingRead?: boolean;
}

function getNotificationCaseStatus(
  notification: Notification,
): CaseStatus | null {
  if (notification.type === "analysis_failed") return "failed";
  if (
    notification.type === "analysis_completed" ||
    notification.type === "feedback_requested" ||
    notification.type === "report_ready"
  ) {
    return "completed";
  }
  return null;
}

export function NotificationItem({
  notification,
  onOpen,
  onMarkRead,
  compact = false,
  isMarkingRead = false,
}: NotificationItemProps) {
  const reduce = useReducedMotion();
  const unread = isNotificationUnread(notification);
  const caseStatus = getNotificationCaseStatus(notification);

  return (
    <motion.article
      animate={{ opacity: 1, y: 0 }}
      className={`relative transition-colors ${
        unread ? "bg-primary/[0.04]" : "bg-card"
      }`}
      initial={reduce ? false : { opacity: 0, y: 5 }}
      layout={!reduce}
    >
      <Link
        aria-label={getNotificationAriaLabel(notification)}
        className={`flex gap-3 rounded-lg outline-none transition hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring ${
          compact ? "p-3 pr-12" : "p-4 pr-14 sm:p-5 sm:pr-16"
        }`}
        href={getNotificationRoute(notification)}
        onClick={() => onOpen(notification)}
      >
        <NotificationIcon type={notification.type} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {notification.title}
                </h3>
                {unread ? (
                  <span
                    aria-label="Unread"
                    className="size-2 shrink-0 rounded-full bg-primary"
                  />
                ) : null}
              </div>
              {notification.metadata.caseReference && caseStatus ? (
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                  <span>{notification.metadata.caseReference}</span>
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${getCaseStatusBadgeClasses(
                      caseStatus,
                    )}`}
                  >
                    {getCaseStatusLabel(caseStatus)}
                  </span>
                </div>
              ) : null}
              <p
                className={`mt-1 text-sm leading-5 text-muted-foreground ${
                  compact ? "line-clamp-2" : ""
                }`}
              >
                {notification.message}
              </p>
              <time
                className="mt-2 block text-xs font-medium text-muted-foreground"
                dateTime={notification.createdAt}
              >
                {formatNotificationTime(notification.createdAt)}
              </time>
            </div>
            <FiChevronRight
              aria-hidden="true"
              className="mt-1 size-4 shrink-0 text-muted-foreground"
            />
          </div>
        </div>
      </Link>
      {unread ? (
        <button
          aria-label={`Mark ${notification.title} as read`}
          className="absolute bottom-3 right-3 z-10 inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground shadow-sm transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 sm:bottom-4 sm:right-4"
          disabled={isMarkingRead}
          onClick={() => onMarkRead(notification)}
          title="Mark as read"
          type="button"
        >
          <FiCheck aria-hidden="true" />
        </button>
      ) : null}
    </motion.article>
  );
}
