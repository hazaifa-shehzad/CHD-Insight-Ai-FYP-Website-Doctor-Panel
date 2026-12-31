import type {
  CasePrediction,
  CaseStatus,
  DashboardTimeRange,
} from "@/features/doctor/dashboard/types/dashboard.types";

export const DASHBOARD_API_ENDPOINT = `${process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1"}/doctor/dashboard`;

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

export const CHART_COLORS = {
  total: "var(--chart-other)",
  chd: "var(--chart-chd)",
  nonChd: "var(--chart-other)",
  pending: "var(--chart-pending)",
  grid: "var(--chart-grid)",
  text: "var(--muted-foreground)",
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
