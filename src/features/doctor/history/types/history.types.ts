export type CaseStatus = "draft" | "ready" | "processing" | "completed" | "failed";
export type PredictionResult = "chd" | "non_chd" | "pending";
export type HistorySortField = "caseReference" | "createdAt" | "updatedAt" | "status";
export type SortDirection = "asc" | "desc";

export interface CaseHistoryItem {
  id: string;
  caseReference: string;
  gestationalAgeWeeks: number;
  status: CaseStatus;
  predictionResult: PredictionResult;
  modelVersion: string | null;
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
