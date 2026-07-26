import type { CaseStatus, HistoryQuery } from "@/features/doctor/history/types/history.types";

export const DEFAULT_HISTORY_QUERY: HistoryQuery = {
  search: "",
  status: "all",
  dateFrom: "",
  dateTo: "",
  page: 1,
  pageSize: 10,
  sortBy: "updatedAt",
  sortDirection: "desc",
};

export const serializeHistoryQuery = (query: HistoryQuery): string => {
  const params = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });
  if (query.search.trim()) params.set("search", query.search.trim());
  if (query.status !== "all") params.set("status", query.status);
  if (query.dateFrom) params.set("dateFrom", query.dateFrom);
  if (query.dateTo) params.set("dateTo", query.dateTo);
  return params.toString();
};

export const updateHistoryQuery = (current: HistoryQuery, patch: Partial<HistoryQuery>): HistoryQuery => ({
  ...current,
  ...patch,
  page: patch.page ?? 1,
});

export const isCaseStatus = (value: string): value is CaseStatus =>
  [
    "draft",
    "ready_for_analysis",
    "processing",
    "completed",
    "failed",
    "archived",
  ].includes(value);
