export const CASE_STATUSES = [
  "draft",
  "submitted",
  "under_review",
  "analysis_complete",
  "report_ready",
  "archived",
] as const;

export const CASE_PRIORITIES = ["routine", "urgent"] as const;

export const CASE_SORT_FIELDS = [
  "caseNumber",
  "patientName",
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
  caseNumber: string;
  patientIdentifier: string;
  patientName: string;
  maternalAge: number;
  gestationalAgeWeeks: number;
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  status: CaseStatus;
  suspectedChdType?: string;
  clinicalNotes?: string;
  imageCount: number;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string;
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
  patientIdentifier: string;
  patientName: string;
  maternalAge: number;
  gestationalAgeWeeks: number;
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  suspectedChdType?: string;
  clinicalNotes?: string;
  initialStatus: Extract<CaseStatus, "draft" | "submitted">;
}

export interface UpdateCaseInput {
  patientIdentifier: string;
  patientName: string;
  maternalAge: number;
  gestationalAgeWeeks: number;
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  status: Exclude<CaseStatus, "archived">;
  suspectedChdType?: string;
  clinicalNotes?: string;
}

export interface ArchiveCaseInput {
  reason: string;
}
