import type {
  CasePriority,
  CaseStatus,
} from "@/features/cases/types/case.types";

export type { CaseStatus };
export type PredictionResult =
  | "chd"
  | "non_chd"
  | "not_analysed"
  | "in_progress"
  | "analysis_failed"
  | "no_result";
export type HistorySortField =
  "caseReference" | "createdAt" | "updatedAt" | "status";
export type SortDirection = "asc" | "desc";

export interface CaseHistoryItem {
  id: string;
  caseReference: string;
  studyDate: string;
  referringClinician: string;
  facility: string;
  priority: CasePriority;
  clinicalCompletion: number;
  status: CaseStatus;
  predictionResult: PredictionResult;
  modelVersion: string | null;
  analysisId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryQuery {
  search: string;
  status: CaseStatus | "all";
  dateFrom: string;
  dateTo: string;
  page: number;
  pageSize: number;
  sortBy: HistorySortField;
  sortDirection: SortDirection;
}

export interface CaseHistoryResponse {
  items: CaseHistoryItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
