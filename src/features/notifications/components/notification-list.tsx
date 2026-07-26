"use client";

import { NotificationEmptyState } from "@/features/notifications/components/notification-empty-state";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import type { Notification } from "@/features/notifications/types/notification.types";

interface NotificationListProps {
  notifications: Notification[];
  onOpen: (notification: Notification) => void;
  onMarkRead: (notification: Notification) => void;
  compact?: boolean;
  markingNotificationId?: string;
}

export function NotificationList({
  notifications,
  onOpen,
  onMarkRead,
  compact = false,
  markingNotificationId,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return <NotificationEmptyState compact={compact} />;
  }

  return (
    <div className="divide-y divide-border" role="list">
      {notifications.map((notification) => (
        <div key={notification.id} role="listitem">
          <NotificationItem
            compact={compact}
            isMarkingRead={markingNotificationId === notification.id}
            notification={notification}
            onMarkRead={onMarkRead}
            onOpen={onOpen}
          />
        </div>
      ))}
    </div>
  );
}
