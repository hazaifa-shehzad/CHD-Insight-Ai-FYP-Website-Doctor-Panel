"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import { toast } from "sonner";

import { doctorSession } from "@/auth/doctor-session";
import { AiServiceStatus } from "@/features/doctor/dashboard/components/ai-service-status";
import { CaseStatusChart } from "@/features/doctor/dashboard/components/case-status-chart";
import { DashboardHeader } from "@/features/doctor/dashboard/components/dashboard-header";
import { DashboardMetrics } from "@/features/doctor/dashboard/components/dashboard-metrics";
import { DashboardTimeFilter } from "@/features/doctor/dashboard/components/dashboard-time-filter";
import { DoctorDashboardSkeleton } from "@/features/doctor/dashboard/components/doctor-dashboard-skeleton";
import { GestationalAgeChart } from "@/features/doctor/dashboard/components/gestational-age-chart";
import { PredictionDistributionChart } from "@/features/doctor/dashboard/components/prediction-distribution-chart";
import { QuickActions } from "@/features/doctor/dashboard/components/quick-actions";
import { RecentCasesTable } from "@/features/doctor/dashboard/components/recent-cases-table";
import { DASHBOARD_ROUTES } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { useDoctorDashboard } from "@/features/doctor/dashboard/hooks/use-doctor-dashboard";
import type { DashboardTimeRange } from "@/features/doctor/dashboard/types/dashboard.types";
import {
  formatDateTime,
  getCaseDetailRoute,
} from "@/features/doctor/dashboard/utils/dashboard.utils";
import { useUnreadNotificationCount } from "@/features/notifications/hooks/use-unread-notification-count";

function ChartLoadingState() {
  return (
    <div className="h-80 animate-pulse rounded-xl border border-border bg-muted/60 motion-reduce:animate-none" />
  );
}

const CaseTrendChart = dynamic(
  () =>
    import("@/features/doctor/dashboard/components/case-trend-chart").then(
      (module) => module.CaseTrendChart,
    ),
  { ssr: false, loading: ChartLoadingState },
);

export function DoctorDashboardScreen() {
  const router = useRouter();
  const [range, setRange] = useState<DashboardTimeRange>("30d");
  const dashboardQuery = useDoctorDashboard(range);

  const client = useQueryClient();
  const { refetch } = dashboardQuery;

  // A new notification means that an analysis ended or a report is ready.
  const unread = useUnreadNotificationCount().data;
  const seen = useRef(unread);
  useEffect(() => {
    if (
      unread !== undefined &&
      seen.current !== undefined &&
      unread > seen.current
    )
      void refetch();
    seen.current = unread;
  }, [unread, refetch]);

  const handleRefresh = useCallback(async () => {
    const account = doctorSession(client).accountSignal;
    const result = await refetch();
    if (account.aborted) return;

    if (result.isSuccess) {
      toast.success("Dashboard data refreshed.");
      return;
    }

    toast.error("Dashboard data could not be refreshed.");
  }, [client, refetch]);

  const handleCaseSelect = useCallback(
    (caseId: string) => router.push(getCaseDetailRoute(caseId)),
    [router],
  );

  const handleViewCases = useCallback(
    () => router.push(DASHBOARD_ROUTES.cases),
    [router],
  );

  const handleCreateCase = useCallback(
    () => router.push(DASHBOARD_ROUTES.createCase),
    [router],
  );

  const handleViewReports = useCallback(
    () => router.push(DASHBOARD_ROUTES.reports),
    [router],
  );

  if (dashboardQuery.isPending) {
    return (
      <div className="w-full bg-background text-foreground">
        <DoctorDashboardSkeleton />
      </div>
    );
  }

  if (!dashboardQuery.data) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-background py-12 text-foreground">
        <section
          className="w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center shadow-sm"
          role="alert"
        >
          <h1 className="mt-4 text-xl font-semibold text-card-foreground">
            Dashboard unavailable
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We could not load the clinical dashboard. Check your connection and
            try again.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <DashboardTimeFilter value={range} onChange={setRange} />
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={dashboardQuery.isFetching}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <FiRefreshCw aria-hidden="true" className="size-4" />
              Try again
            </button>
          </div>
        </section>
      </div>
    );
  }

  const dashboard = dashboardQuery.data;

  return (
    <div className="w-full space-y-6 bg-background text-foreground">
      <DashboardHeader
        doctorName={dashboard.doctorName}
        lastUpdatedAt={dashboard.lastUpdatedAt}
        range={range}
        isRefreshing={dashboardQuery.isRefetching}
        onRangeChange={setRange}
        onRefresh={() => void handleRefresh()}
      />

      {dashboardQuery.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm"
        >
          The dashboard could not be updated. These numbers are from{" "}
          {formatDateTime(dashboard.lastUpdatedAt)}.
        </p>
      ) : null}

      {/* While another period loads, the numbers still belong to the earlier one. */}
      <div
        aria-busy={dashboardQuery.isPlaceholderData}
        className={`space-y-6 transition-opacity ${dashboardQuery.isPlaceholderData ? "opacity-50" : ""}`}
      >
        <DashboardMetrics metrics={dashboard.metrics} />

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(20rem,1fr)]">
          <CaseTrendChart data={dashboard.caseTrend} />
          <div className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
            <PredictionDistributionChart
              data={dashboard.predictionDistribution}
            />
            <CaseStatusChart data={dashboard.caseStatus} />
          </div>
        </div>

        <GestationalAgeChart
          cases={dashboard.recentCases}
          onCaseSelect={handleCaseSelect}
        />

        <RecentCasesTable
          key={range}
          cases={dashboard.recentCases}
          onCaseSelect={handleCaseSelect}
          onViewAll={handleViewCases}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <QuickActions
          onCreateCase={handleCreateCase}
          onViewCases={handleViewCases}
          onViewReports={handleViewReports}
        />
        <AiServiceStatus
          service={dashboard.aiService}
          isCurrent={!dashboardQuery.isError}
          isRefreshing={dashboardQuery.isRefetching}
          onRefresh={() => void handleRefresh()}
        />
      </div>
    </div>
  );
}
