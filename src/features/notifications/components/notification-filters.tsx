"use client";

import { FiFilter } from "react-icons/fi";
import { NOTIFICATION_FILTER_OPTIONS } from "@/features/notifications/constants/notification.constants";
import type { NotificationFilter } from "@/features/notifications/types/notification.types";
import { isNotificationFilter } from "@/features/notifications/utils/notification.utils";

interface NotificationFiltersProps { value: NotificationFilter; onChange: (value: NotificationFilter) => void }
export function NotificationFilters({ value, onChange }: NotificationFiltersProps) {
  return <div className="flex items-center gap-2"><FiFilter className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" /><label htmlFor="notification-filter" className="sr-only">Filter notifications</label><select id="notification-filter" value={value} onChange={(event) => { if (isNotificationFilter(event.target.value)) onChange(event.target.value); }} className="h-10 min-w-0 rounded-lg border border-input bg-background px-3 text-sm font-semibold text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 sm:min-w-52">{NOTIFICATION_FILTER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>;
}
