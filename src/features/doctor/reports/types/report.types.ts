import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
import type { CaseStatus } from "@/features/cases/types/case.types";

export type ReportStatus = "PROCESSING" | "GENERATED" | "FAILED";
export type ReportDateRange = "all" | "7d" | "30d" | "90d";
export type ReportSort = "newest" | "oldest" | "case-asc";
export type ReportStatusFilter = "all" | ReportStatus;
export type ReportResultFilter = "all" | "CHD" | "NON_CHD";

export interface ReportFilters {
  /** Only the reports of this case. */
  caseId?: string;
  /** Only the reports of this analysis. */
  analysisId?: string;
  search: string;
  status: ReportStatusFilter;
  dateRange: ReportDateRange;
  result: ReportResultFilter;
  modelVersion: string;
  sort: ReportSort;
  page: number;
  pageSize: number;
}

export interface ReportListItem {
  id: string;
  reportId: string;
  caseId: string;
  caseReference: string;
  caseStatus: CaseStatus;
  analysisId: string;
  analysisVersion: number;
  status: ReportStatus;
  result: "CHD" | "NON_CHD";
  modelVersion: string;
  reportVersion: number;
  /** Null while the report is still being made. */
  generatedAt: string | null;
}

export interface ReportCaseSummary {
  caseId: string;
  caseReference: string;
  analysisId: string;
  analysisVersion: number;
  analysisCompletedAt: string;
  studyDate: string;
  referringClinician: string;
  facility: string;
  authorizedDoctor: string;
}

export interface ReportClinicalSummaryData {
  snapshotId: string;
  values: ClinicalDataDraftValues;
  imageIds: string[];
}

export interface ReportPredictionSummaryData {
  label: "CHD" | "Non-CHD";
  predictionScore: number;
  selectedThreshold: number;
  recommendedAction: string;
}

export interface ReportExplainabilitySummaryData {
  narrative?: string | null;
}

export interface ReportModelInformationData {
  modelName: string;
  modelVersion: string;
  clinicalPreprocessingVersion: string;
  imagePreprocessingVersion?: string | null;
  reportVersion: number;
  generatedAt: string;
}

export interface Report extends ReportListItem {
  caseSummary: ReportCaseSummary;
  clinicalSummary: ReportClinicalSummaryData;
  predictionSummary: ReportPredictionSummaryData;
  explainabilitySummary: ReportExplainabilitySummaryData;
  modelInformation: ReportModelInformationData;
  generatedAt: string;
  disclaimer: string;
}

export interface ReportsResponse {
  items: ReportListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  modelVersions: string[];
}

export interface GenerateReportInput {
  analysisId: string;
}
export interface RegenerateReportInput {
  reportId: string;
  analysisId: string;
  reason: string;
}
export interface DownloadedReport {
  blob: Blob;
  filename: string;
}
