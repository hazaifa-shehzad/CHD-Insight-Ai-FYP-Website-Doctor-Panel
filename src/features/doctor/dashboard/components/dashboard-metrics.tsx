import { ChdCasesCard } from "@/features/doctor/dashboard/components/chd-cases-card";
import { NonChdCasesCard } from "@/features/doctor/dashboard/components/non-chd-cases-card";
import { PendingCasesCard } from "@/features/doctor/dashboard/components/pending-cases-card";
import { TotalCasesCard } from "@/features/doctor/dashboard/components/total-cases-card";
import type { DashboardMetrics as DashboardMetricsData } from "@/features/doctor/dashboard/types/dashboard.types";

interface DashboardMetricsProps {
  metrics: DashboardMetricsData;
}

export function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  return (
    <section aria-labelledby="dashboard-metrics-heading">
      <h2 id="dashboard-metrics-heading" className="sr-only">
        Dashboard metrics
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TotalCasesCard metric={metrics.totalCases} />
        <ChdCasesCard metric={metrics.chdCases} />
        <NonChdCasesCard metric={metrics.nonChdCases} />
        <PendingCasesCard metric={metrics.pendingCases} />
      </div>
    </section>
  );
}
