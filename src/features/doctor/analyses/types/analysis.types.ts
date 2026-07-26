export type AnalysisStatus =
  | "DRAFT"
  | "READY"
  | "QUEUED"
  | "VALIDATING"
  | "PREPROCESSING"
  | "IMAGE_ANALYSIS"
  | "CLINICAL_ANALYSIS"
  | "FUSION"
  | "EXPLAINABILITY"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type ReadinessItemStatus = "COMPLETE" | "INCOMPLETE" | "WARNING";

export interface Analysis {
  id: string;
  caseId: string;
  caseReference: string;
  status: AnalysisStatus;
  progress: number;
  currentStep: string;
  message: string;
  canRetry: boolean;
  createdAt: string;
  updatedAt: string;
  startedAt?: string;
  completedAt?: string;
  errorCode?: string;
  errorMessage?: string;
  version?: number;
  inputSnapshot?: AnalysisInputSnapshot;
  demonstrationResult?: "CHD" | "NON_CHD";
}

export interface AnalysisInputSnapshot {
  id: string;
  capturedAt: string;
  clinicalValues: import("@/features/clinical-data/types/clinical-data.types").ClinicalDataDraftValues;
  ultrasoundImageIds: string[];
  clinicalPreprocessingVersion: string;
  imagePreprocessingVersion?: string;
}

export interface AnalysisReadinessItem {
  id: string;
  label: string;
  description: string;
  status: ReadinessItemStatus;
  actionHref?: string;
  actionLabel?: string;
}

export interface ClinicalReviewField {
  id: string;
  label: string;
  value: string;
  unit?: string;
  category?: string;
}

export interface ClinicalReviewSummary {
  completedFields: number;
  requiredFields: number;
  lastUpdatedAt: string;
  fields: ClinicalReviewField[];
}

export interface UltrasoundReviewImage {
  id: string;
  filename: string;
  viewLabel: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  previewUrl?: string;
  cardiacView?: string;
  technicalValidationStatus?: string;
  clinicalValidationStatus?: string;
  deIdentificationConfirmed?: boolean;
  qualityConfirmed?: boolean;
}

export interface ImageReviewSummary {
  acceptedImages: number;
  requiredImages: number;
  lastUpdatedAt: string;
  images: UltrasoundReviewImage[];
}

export interface AnalysisReadiness {
  caseId: string;
  caseReference: string;
  ready: boolean;
  checkedAt: string;
  items: AnalysisReadinessItem[];
  blockers: string[];
  warnings: string[];
  clinical: ClinicalReviewSummary;
  images: ImageReviewSummary;
  eligibility: {
    singletonPregnancyConfirmed: boolean | null;
    prenatalFetalCardiacExamConfirmed: boolean | null;
  };
}

export interface StartAnalysisInput {
  caseId: string;
  acknowledgementAccepted: true;
  singletonPregnancyConfirmed: true;
  prenatalFetalCardiacExamConfirmed: true;
}

export interface RetryAnalysisInput {
  analysisId: string;
  reason?: string;
}

export interface AnalysisStatusMeta {
  label: string;
  description: string;
  tone: "neutral" | "info" | "success" | "warning" | "danger";
}
