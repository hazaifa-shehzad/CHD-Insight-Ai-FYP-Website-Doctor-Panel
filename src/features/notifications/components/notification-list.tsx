"use client";

import { NotificationEmptyState } from "@/features/notifications/components/notification-empty-state";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import type { Notification } from "@/features/notifications/types/notification.types";

interface NotificationListProps { notifications: Notification[]; onOpen: (notification: Notification) => void; compact?: boolean }

export function NotificationList({ notifications, onOpen, compact = false }: NotificationListProps) {
  if (notifications.length === 0) return <NotificationEmptyState compact={compact} />;
  return <div className="divide-y divide-border" role="list">{notifications.map((notification) => <div key={notification.id} role="listitem"><NotificationItem notification={notification} onOpen={onOpen} compact={compact} /></div>)}</div>;
}
