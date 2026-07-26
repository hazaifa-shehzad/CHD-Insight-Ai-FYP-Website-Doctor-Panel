import {
  CASE_STATUS_LABELS,
  DASHBOARD_RANGE_CONFIG,
  PREDICTION_LABELS,
} from "@/features/doctor/dashboard/constants/dashboard.constants";
import type {
  CasePrediction,
  CaseStatus,
  ChartDistributionPoint,
  DashboardMetric,
  DashboardTimeRange,
  DoctorDashboardData,
  RecentCase,
} from "@/features/doctor/dashboard/types/dashboard.types";

const numberFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
});

export function formatCompactNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDateTime(value: string): string {
  return dateTimeFormatter.format(new Date(value));
}

export function formatConfidence(value: number | null): string {
  return value === null ? "Pending" : `${Math.round(value * 100)}%`;
}

export function formatPredictionLabel(prediction: CasePrediction): string {
  return PREDICTION_LABELS[prediction];
}

export function formatCaseStatusLabel(status: CaseStatus): string {
  return CASE_STATUS_LABELS[status];
}

export function getChangeDirection(changePercentage: number):
  | "increase"
  | "decrease"
  | "unchanged" {
  if (changePercentage > 0) {
    return "increase";
  }

  if (changePercentage < 0) {
    return "decrease";
  }

  return "unchanged";
}

export function getCaseDetailRoute(caseId: string): string {
  return `/doctor/cases/${encodeURIComponent(caseId)}`;
}

function roundMetric(value: number): number {
  return Math.max(0, Math.round(value));
}

function createMetric(
  value: number,
  changePercentage: number,
  comparisonLabel: string,
): DashboardMetric {
  return {
    value: roundMetric(value),
    changePercentage,
    comparisonLabel,
  };
}

function createTrendData(
  range: DashboardTimeRange,
  now: Date,
): DoctorDashboardData["caseTrend"] {
  const config = DASHBOARD_RANGE_CONFIG[range];

  return Array.from({ length: config.points }, (_, index) => {
    const reverseIndex = config.points - index - 1;
    const pointDate = new Date(now);
    pointDate.setDate(pointDate.getDate() - reverseIndex * config.intervalDays);

    const seasonalOffset = Math.sin((index + 1) * 1.18) * 2.4;
    const totalCases = Math.max(
      4,
      Math.round(
        10 +
          config.volumeMultiplier * 0.45 +
          index * 0.7 +
          seasonalOffset,
      ),
    );
    const chdCases = Math.max(
      1,
      Math.round(totalCases * (0.14 + (index % 3) * 0.012)),
    );
    const nonChdCases = Math.max(0, totalCases - chdCases);

    return {
      date: pointDate.toISOString(),
      label:
        range === "1y"
          ? monthFormatter.format(pointDate)
          : shortDateFormatter.format(pointDate),
      totalCases,
      chdCases,
      nonChdCases,
    };
  });
}

function createRecentCases(now: Date): RecentCase[] {
  const predictions: CasePrediction[] = [
    "non-chd",
    "chd",
    "pending",
    "non-chd",
    "chd",
    "non-chd",
  ];
  const statuses: CaseStatus[] = [
    "completed",
    "draft",
    "ready_for_analysis",
    "processing",
    "failed",
    "archived",
  ];

  return Array.from({ length: 18 }, (_, index) => {
    const prediction = predictions[index % predictions.length];
    const status = statuses[index % statuses.length];
    const submittedAt = new Date(now);
    submittedAt.setHours(submittedAt.getHours() - (index * 5 + 1));

    return {
      id: `case-${String(index + 1).padStart(3, "0")}`,
      caseReference: `CHD-2026-${String(1048 - index).padStart(4, "0")}`,
      gestationalAgeWeeks: 20 + (index % 15),
      submittedAt: submittedAt.toISOString(),
      prediction,
      confidence:
        prediction === "pending"
          ? null
          : Math.min(0.99, 0.82 + ((index * 7) % 16) / 100),
      status,
    };
  });
}

function createStatusDistribution(
  recentCases: RecentCase[],
): ChartDistributionPoint[] {
  const statusOrder: CaseStatus[] = [
    "completed",
    "draft",
    "ready_for_analysis",
    "processing",
    "failed",
    "archived",
  ];

  return statusOrder.map((status) => ({
    key: status,
    label: CASE_STATUS_LABELS[status],
    value: recentCases.filter((item) => item.status === status).length,
  }));
}

export function buildMockDoctorDashboard(
  range: DashboardTimeRange,
  now = new Date(),
): DoctorDashboardData {
  const config = DASHBOARD_RANGE_CONFIG[range];
  const totalCases = roundMetric(36 * config.volumeMultiplier);
  const chdCases = roundMetric(totalCases * 0.163);
  const pendingCases = Math.max(3, roundMetric(totalCases * 0.074));
  const nonChdCases = Math.max(0, totalCases - chdCases - pendingCases);
  const recentCases = createRecentCases(now);

  return {
    doctorName: "Dr. Ayesha Khan",
    lastUpdatedAt: now.toISOString(),
    metrics: {
      totalCases: createMetric(totalCases, 8.4, config.comparisonLabel),
      chdCases: createMetric(chdCases, 3.2, config.comparisonLabel),
      nonChdCases: createMetric(nonChdCases, 9.1, config.comparisonLabel),
      pendingCases: createMetric(pendingCases, -12.5, config.comparisonLabel),
    },
    caseTrend: createTrendData(range, now),
    predictionDistribution: [
      { key: "chd", label: PREDICTION_LABELS.chd, value: chdCases },
      {
        key: "non-chd",
        label: PREDICTION_LABELS["non-chd"],
        value: nonChdCases,
      },
      {
        key: "pending",
        label: PREDICTION_LABELS.pending,
        value: pendingCases,
      },
    ],
    caseStatus: createStatusDistribution(recentCases),
    recentCases,
    aiService: {
      status: "operational",
      latencyMs: 184,
      modelVersion: "CARDIUM Fusion v1.4.2",
      lastCheckedAt: now.toISOString(),
    },
  };
}
