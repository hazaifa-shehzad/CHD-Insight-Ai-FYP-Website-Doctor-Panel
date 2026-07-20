import { FiCheckCircle } from "react-icons/fi";

import { MetricCard } from "@/features/doctor/dashboard/components/total-cases-card";
import type { DashboardMetric } from "@/features/doctor/dashboard/types/dashboard.types";

interface NonChdCasesCardProps {
  metric: DashboardMetric;
}

export function NonChdCasesCard({ metric }: NonChdCasesCardProps) {
  return (
    <MetricCard
      title="Non-CHD cases"
      description="Cases with no CHD indicators detected in the current prediction output."
      metric={metric}
      icon={FiCheckCircle}
      tone="positive"
    />
  );
}
