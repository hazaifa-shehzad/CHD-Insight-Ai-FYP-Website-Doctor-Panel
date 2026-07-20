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
  details: (caseId: string) => `/doctor/cases/${caseId}`,
  edit: (caseId: string) => `/doctor/cases/${caseId}/edit`,
} as const;

export const CASE_STATUS_OPTIONS: ReadonlyArray<{
  value: CaseStatus | "all";
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "analysis_complete", label: "Analysis complete" },
  { value: "report_ready", label: "Report ready" },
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

export const CHD_TYPE_OPTIONS = [
  "Unspecified / screening",
  "Ventricular septal defect",
  "Atrial septal defect",
  "Tetralogy of Fallot",
  "Transposition of the great arteries",
  "Hypoplastic left heart syndrome",
] as const;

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
