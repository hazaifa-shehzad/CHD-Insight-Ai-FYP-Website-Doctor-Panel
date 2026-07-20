import { FiAlertTriangle, FiCheckCircle, FiFileText, FiHelpCircle, FiInfo, FiShield } from "react-icons/fi";
import type { NotificationType } from "@/features/notifications/types/notification.types";

interface NotificationIconProps { type: NotificationType; className?: string }
const iconByType = { analysis_completed: FiCheckCircle, analysis_failed: FiAlertTriangle, feedback_requested: FiHelpCircle, report_ready: FiFileText, security_alert: FiShield, system: FiInfo } satisfies Record<NotificationType, typeof FiInfo>;

export function NotificationIcon({ type, className = "" }: NotificationIconProps) {
  const Icon = iconByType[type];
  const tone = type === "analysis_failed" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary";
  return <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg ${tone} ${className}`} aria-hidden="true"><Icon className="size-4" /></span>;
}
