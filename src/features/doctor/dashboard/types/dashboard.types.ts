export const DASHBOARD_TIME_RANGES = ["7d", "30d", "90d", "1y"] as const;

export type DashboardTimeRange = (typeof DASHBOARD_TIME_RANGES)[number];

export type CasePrediction = "chd" | "non-chd" | "pending";

export type { CaseStatus } from "@/features/cases/types/case.types";
import type { CaseStatus } from "@/features/cases/types/case.types";

export type AiServiceHealth = "operational" | "degraded" | "offline";

export interface DashboardMetric {
  value: number;
  /** Null when there is nothing earlier to compare with. */
  changePercentage: number | null;
  comparisonLabel: string;
}

export interface DashboardMetrics {
  totalCases: DashboardMetric;
  chdCases: DashboardMetric;
  nonChdCases: DashboardMetric;
  pendingCases: DashboardMetric;
}

export interface CaseTrendPoint {
  date: string;
  label: string;
  totalCases: number;
  chdCases: number;
  nonChdCases: number;
}

export interface ChartDistributionPoint {
  key: string;
  label: string;
  value: number;
}

/** The class names as the server stores them. */
export interface PredictionDistributionPoint {
  key: "CHD" | "Non_CHD";
  value: number;
}

export interface RecentCase {
  id: string;
  caseReference: string;
  gestationalAgeWeeks: number | null;
  submittedAt: string;
  prediction: CasePrediction;
  predictionScore?: number | null;
  status: CaseStatus;
}

export interface AiServiceStatusData {
  status: AiServiceHealth;
  latencyMs: number | null;
  modelVersion: string | null;
  lastCheckedAt: string;
}

export interface DoctorDashboardData {
  doctorName: string;
  lastUpdatedAt: string;
  metrics: DashboardMetrics;
  caseTrend: CaseTrendPoint[];
  predictionDistribution: PredictionDistributionPoint[];
  caseStatus: ChartDistributionPoint[];
  recentCases: RecentCase[];
  aiService: AiServiceStatusData;
}

export interface DashboardApiResponse {
  data: DoctorDashboardData;
}

export interface DashboardQueryParams {
  range: DashboardTimeRange;
  signal?: AbortSignal;
}
