"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { FiChevronRight } from "react-icons/fi";
import { NotificationIcon } from "@/features/notifications/components/notification-icon";
import type { Notification } from "@/features/notifications/types/notification.types";
import { getNotificationRoute } from "@/features/notifications/utils/get-notification-route";
import { formatNotificationTime, getNotificationAriaLabel, isNotificationUnread } from "@/features/notifications/utils/notification.utils";

interface NotificationItemProps { notification: Notification; onOpen: (notification: Notification) => void; compact?: boolean }

export function NotificationItem({ notification, onOpen, compact = false }: NotificationItemProps) {
  const reduce = useReducedMotion();
  const unread = isNotificationUnread(notification);
  return (
    <motion.article layout={!reduce} initial={reduce ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`relative transition-colors ${unread ? "bg-primary/[0.04]" : "bg-card"}`}>
      <Link href={getNotificationRoute(notification)} onClick={() => onOpen(notification)} aria-label={getNotificationAriaLabel(notification)} className={`flex gap-3 rounded-lg outline-none transition hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring ${compact ? "p-3" : "p-4 sm:p-5"}`}>
        <NotificationIcon type={notification.type} />
        <div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><div className="flex items-center gap-2"><h3 className="truncate text-sm font-semibold text-foreground">{notification.title}</h3>{unread ? <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" /> : null}</div><p className={`mt-1 text-sm leading-5 text-muted-foreground ${compact ? "line-clamp-2" : ""}`}>{notification.message}</p><time dateTime={notification.createdAt} className="mt-2 block text-xs font-medium text-muted-foreground">{formatNotificationTime(notification.createdAt)}</time></div><FiChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /></div></div>
      </Link>
    </motion.article>
  );
}
