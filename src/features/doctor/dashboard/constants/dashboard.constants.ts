import type {
  CasePrediction,
  CaseStatus,
  DashboardTimeRange,
} from "@/features/doctor/dashboard/types/dashboard.types";

export const DASHBOARD_API_ENDPOINT = "/api/v1/doctor/dashboard";

export const DASHBOARD_QUERY_KEY = "doctor-dashboard";

export const DASHBOARD_ROUTES = {
  createCase: "/doctor/cases/new",
  cases: "/doctor/cases",
  reports: "/doctor/reports",
} as const;

export const DASHBOARD_TIME_RANGE_OPTIONS: ReadonlyArray<{
  value: DashboardTimeRange;
  label: string;
}> = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "1y", label: "Last 12 months" },
];

export const DASHBOARD_RANGE_CONFIG: Record<
  DashboardTimeRange,
  {
    points: number;
    intervalDays: number;
    volumeMultiplier: number;
    comparisonLabel: string;
  }
> = {
  "7d": {
    points: 7,
    intervalDays: 1,
    volumeMultiplier: 1,
    comparisonLabel: "vs previous 7 days",
  },
  "30d": {
    points: 10,
    intervalDays: 3,
    volumeMultiplier: 3.6,
    comparisonLabel: "vs previous 30 days",
  },
  "90d": {
    points: 12,
    intervalDays: 7,
    volumeMultiplier: 9.8,
    comparisonLabel: "vs previous 90 days",
  },
  "1y": {
    points: 12,
    intervalDays: 30,
    volumeMultiplier: 38,
    comparisonLabel: "vs previous 12 months",
  },
};

export const CHART_COLORS = {
  total: "hsl(var(--chart-1, 173 70% 32%))",
  chd: "hsl(var(--destructive, 0 72% 51%))",
  nonChd: "hsl(var(--chart-2, 204 56% 36%))",
  pending: "hsl(var(--chart-4, 38 78% 52%))",
  completed: "hsl(var(--chart-1, 173 70% 32%))",
  ready_for_analysis: "hsl(var(--chart-2, 204 56% 36%))",
  processing: "hsl(var(--chart-3, 198 65% 45%))",
  draft: "hsl(var(--chart-4, 38 78% 52%))",
  failed: "hsl(var(--destructive, 0 72% 51%))",
  archived: "hsl(var(--muted-foreground, 215 16% 47%))",
  grid: "hsl(var(--border, 214 22% 88%))",
  text: "hsl(var(--muted-foreground, 215 16% 47%))",
} as const;

export const PREDICTION_LABELS: Record<CasePrediction, string> = {
  chd: "CHD detected",
  "non-chd": "Non-CHD",
  pending: "Pending",
};

export const CASE_STATUS_LABELS: Record<CaseStatus, string> = {
  completed: "Completed",
  ready_for_analysis: "Ready for Analysis",
  processing: "Processing",
  draft: "Draft",
  failed: "Failed",
  archived: "Archived",
};

export const MOCK_REQUEST_DELAY_MS = 450;
