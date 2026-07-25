export type ReportStatus = "PROCESSING" | "GENERATED" | "FAILED";
export type ReportDateRange = "all" | "7d" | "30d" | "90d";
export type ReportSort = "newest" | "oldest" | "case-asc";
export type ReportStatusFilter = "all" | ReportStatus;
export type ReportResultFilter = "all" | "CHD" | "NON_CHD";

export interface ReportFilters {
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
  analysisId: string;
  title: string;
  status: ReportStatus;
  result: "CHD" | "NON_CHD";
  confidence?: number;
  generatedAt: string;
  updatedAt: string;
  generatedBy: string;
  modelVersion: string;
  reportVersion: number;
}

export interface ReportCaseSummary {
  caseId: string;
  caseReference: string;
  analysisId: string;
  analysisDate: string;
  studyDate: string;
  ultrasoundView: string;
  referringClinician: string;
  facility: string;
  doctorInformation: string;
}

export interface ReportClinicalSummaryData {
  gestationalAge: string;
  maternalAge: string;
  fetalHeartRate: string;
  familyHistory: string;
  relevantNotes: string[];
}

export interface ReportPredictionSummaryData {
  label: "CHD" | "Non-CHD";
  confidence?: number;
  recommendedAction: string;
}

export interface ReportExplainabilitySummaryData {
  primaryImageRegion: string;
  primaryClinicalFeature: string;
  narrative: string;
}

export interface ReportModelInformationData {
  modelName: string;
  modelVersion: string;
  imageModel: string;
  clinicalModel: string;
  fusionMethod: string;
  generatedAt: string;
}

export interface Report extends ReportListItem {
  caseSummary: ReportCaseSummary;
  clinicalSummary: ReportClinicalSummaryData;
  predictionSummary: ReportPredictionSummaryData;
  explainabilitySummary: ReportExplainabilitySummaryData;
  modelInformation: ReportModelInformationData;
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
  reason: string;
}

export interface DownloadedReport {
  blob: Blob;
  filename: string;
}
