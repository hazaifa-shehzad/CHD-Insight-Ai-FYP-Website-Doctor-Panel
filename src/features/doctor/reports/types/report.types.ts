export type ReportStatus = "ready" | "generating" | "failed";
export type ReportDateRange = "all" | "7d" | "30d" | "90d";
export type ReportSort = "newest" | "oldest" | "case-asc";
export type ReportStatusFilter = "all" | ReportStatus;

export interface ReportFilters {
  search: string;
  status: ReportStatusFilter;
  dateRange: ReportDateRange;
  sort: ReportSort;
}

export interface ReportListItem {
  id: string;
  caseId: string;
  patientReference: string;
  title: string;
  status: ReportStatus;
  predictionLabel: string;
  probability: number;
  generatedAt: string;
  updatedAt: string;
  modelVersion: string;
}

export interface ReportCaseSummary {
  caseId: string;
  patientReference: string;
  studyDate: string;
  ultrasoundView: string;
  referringClinician: string;
  facility: string;
}

export interface ReportClinicalSummaryData {
  gestationalAge: string;
  maternalAge: string;
  fetalHeartRate: string;
  familyHistory: string;
  relevantNotes: string[];
}

export interface ReportPredictionSummaryData {
  label: string;
  probability: number;
  riskBand: "low" | "moderate" | "high";
  imageBranchProbability: number;
  clinicalBranchProbability: number;
  recommendedAction: string;
}

export interface ReportExplainabilitySummaryData {
  primaryImageRegion: string;
  primaryClinicalFeature: string;
  imageContribution: number;
  clinicalContribution: number;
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
}

export interface GenerateReportInput {
  caseId: string;
}

export interface RegenerateReportInput {
  reportId: string;
  reason: string;
}

export interface DownloadedReport {
  blob: Blob;
  filename: string;
}
