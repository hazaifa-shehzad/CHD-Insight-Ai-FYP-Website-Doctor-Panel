import type {
  CaseListQuery,
  CasePriority,
  CaseStatus,
} from "@/features/cases/types/case.types";

export const CASE_QUERY_KEYS = {
  all: ["cases"] as const,
  lists: () => [...CASE_QUERY_KEYS.all, "list"] as const,
  list: (query: CaseListQuery) => [...CASE_QUERY_KEYS.lists(), query] as const,
  details: () => [...CASE_QUERY_KEYS.all, "detail"] as const,
  detail: (caseId: string) => [...CASE_QUERY_KEYS.details(), caseId] as const,
};

export const CASE_ROUTES = {
  list: "/doctor/cases",
  new: "/doctor/cases/new",
  details: (caseId: string) =>
    `/doctor/cases/${encodeURIComponent(caseId)}`,
  edit: (caseId: string) =>
    `/doctor/cases/${encodeURIComponent(caseId)}/edit`,
  clinicalData: (caseId: string) =>
    `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data`,
  workflow: {
    information: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/edit?workflow=1`,
    clinicalData: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data?workflow=1`,
    uploads: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/uploads?workflow=1`,
    review: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/review?workflow=1`,
    analysis: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/analysis?workflow=1`,
    result: (caseId: string) =>
      `/doctor/cases/${encodeURIComponent(caseId)}/result?workflow=1`,
  },
} as const;

export const CASE_STATUS_OPTIONS: ReadonlyArray<{
  value: CaseStatus | "all";
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "ready_for_analysis", label: "Ready for Analysis" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "archived", label: "Archived" },
];

export const CASE_PRIORITY_OPTIONS: ReadonlyArray<{
  value: CasePriority | "all";
  label: string;
}> = [
  { value: "all", label: "All priorities" },
  { value: "routine", label: "Routine" },
  { value: "urgent", label: "Urgent" },
];

export const CASE_PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const DEFAULT_CASE_QUERY: CaseListQuery = {
  search: "",
  status: "all",
  priority: "all",
  page: 1,
  pageSize: 10,
  sortBy: "updatedAt",
  sortDirection: "desc",
};
