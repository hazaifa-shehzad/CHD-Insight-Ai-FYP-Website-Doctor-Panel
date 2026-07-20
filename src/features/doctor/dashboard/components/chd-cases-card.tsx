import { FiAlertCircle } from "react-icons/fi";

import { MetricCard } from "@/features/doctor/dashboard/components/total-cases-card";
import type { DashboardMetric } from "@/features/doctor/dashboard/types/dashboard.types";

interface ChdCasesCardProps {
  metric: DashboardMetric;
}

export function ChdCasesCard({ metric }: ChdCasesCardProps) {
  return (
    <MetricCard
      title="CHD cases"
      description="Cases where the AI model identified congenital heart disease indicators."
      metric={metric}
      icon={FiAlertCircle}
      tone="critical"
    />
  );
}
