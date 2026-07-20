import { FiClock } from "react-icons/fi";

import { MetricCard } from "@/features/doctor/dashboard/components/total-cases-card";
import type { DashboardMetric } from "@/features/doctor/dashboard/types/dashboard.types";

interface PendingCasesCardProps {
  metric: DashboardMetric;
}

export function PendingCasesCard({ metric }: PendingCasesCardProps) {
  return (
    <MetricCard
      title="Pending review"
      description="Cases awaiting AI processing, clinician verification, or a final decision."
      metric={metric}
      icon={FiClock}
      tone="warning"
    />
  );
}
