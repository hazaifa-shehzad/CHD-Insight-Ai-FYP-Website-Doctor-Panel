export const CASE_STATUSES = [
  "draft",
  "ready_for_analysis",
  "processing",
  "completed",
  "failed",
  "archived",
] as const;

export const CASE_PRIORITIES = ["routine", "urgent"] as const;

export const CASE_SORT_FIELDS = [
  "caseReference",
  "studyDate",
  "status",
  "priority",
  "updatedAt",
] as const;

export type CaseStatus = (typeof CASE_STATUSES)[number];
export type CasePriority = (typeof CASE_PRIORITIES)[number];
export type CaseSortField = (typeof CASE_SORT_FIELDS)[number];
export type SortDirection = "asc" | "desc";

export interface CaseTimelineEvent {
  id: string;
  status: CaseStatus;
  label: string;
  description: string;
  occurredAt: string;
  actor: string;
}

export interface ClinicalCase {
  id: string;
  caseReference: string;
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  status: CaseStatus;
  clinicalNotes?: string;
  imageCount: number;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
  archivedFromStatus?: Exclude<CaseStatus, "archived">;
  canRestore?: boolean;
  revisionOfCaseId?: string;
  failureResolution?: {
    code: string;
    message: string;
    allowInputCorrection: boolean;
    allowRetry: boolean;
  };
  timeline: CaseTimelineEvent[];
}

export interface CaseListQuery {
  search: string;
  status: CaseStatus | "all";
  priority: CasePriority | "all";
  page: number;
  pageSize: number;
  sortBy: CaseSortField;
  sortDirection: SortDirection;
}

export interface CaseListResponse {
  items: ClinicalCase[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateCaseInput {
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  clinicalNotes?: string;
  initialStatus: "draft";
}

export interface UpdateCaseInput {
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  clinicalNotes?: string;
}

export interface ArchiveCaseInput {
  reason: string;
}
