import type {
  ReportDateRange,
  ReportFilters,
  ReportSort,
  ReportStatusFilter,
} from "../types/report.types";

export const REPORTS_QUERY_KEYS = {
  all: ["reports"] as const,
  list: (filters: ReportFilters) => ["reports", "list", filters] as const,
  detail: (reportId: string) => ["reports", "detail", reportId] as const,
  ofAnalysis: (analysisId: string) =>
    ["reports", "analysis", analysisId] as const,
};

export const DEFAULT_REPORT_FILTERS: ReportFilters = {
  search: "",
  status: "all",
  dateRange: "all",
  result: "all",
  modelVersion: "all",
  sort: "newest",
  page: 1,
  pageSize: 10,
};

export const REPORT_STATUS_OPTIONS: Array<{
  value: ReportStatusFilter;
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "GENERATED", label: "Generated" },
  { value: "PROCESSING", label: "Processing" },
  { value: "FAILED", label: "Failed" },
];

export const REPORT_DATE_RANGE_OPTIONS: Array<{
  value: ReportDateRange;
  label: string;
}> = [
  { value: "all", label: "Any time" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
];

export const REPORT_SORT_OPTIONS: Array<{
  value: ReportSort;
  label: string;
}> = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "case-asc", label: "Case reference A to Z" },
];
