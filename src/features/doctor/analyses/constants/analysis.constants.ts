import type {
  AnalysisStatus,
  AnalysisStatusMeta,
} from "@/features/analyses/types/analysis.types";

export const ANALYSIS_QUERY_KEYS = {
  all: ["analyses"] as const,
  detail: (analysisId: string) => ["analyses", analysisId] as const,
  status: (analysisId: string) => ["analyses", analysisId, "status"] as const,
  readiness: (caseId: string) => ["analyses", "readiness", caseId] as const,
};

export const TERMINAL_ANALYSIS_STATUSES: ReadonlySet<AnalysisStatus> = new Set([
  "COMPLETED",
  "FAILED",
  "CANCELLED",
]);

export const PROCESSING_ANALYSIS_STATUSES: ReadonlySet<AnalysisStatus> = new Set([
  "QUEUED",
  "VALIDATING",
  "PREPROCESSING",
  "IMAGE_ANALYSIS",
  "CLINICAL_ANALYSIS",
  "FUSION",
  "EXPLAINABILITY",
]);

export const ANALYSIS_STATUS_META: Record<AnalysisStatus, AnalysisStatusMeta> = {
  DRAFT: {
    label: "Draft",
    description: "The case is incomplete and cannot be analyzed yet.",
    tone: "neutral",
  },
  READY: {
    label: "Ready",
    description: "Required clinical data and ultrasound images are available.",
    tone: "success",
  },
  QUEUED: {
    label: "Queued",
    description: "The request is waiting for the analysis service.",
    tone: "info",
  },
  VALIDATING: {
    label: "Validating inputs",
    description: "The system is confirming case completeness and input integrity.",
    tone: "info",
  },
  PREPROCESSING: {
    label: "Preparing data",
    description: "Ultrasound and clinical inputs are being prepared for inference.",
    tone: "info",
  },
  IMAGE_ANALYSIS: {
    label: "Reviewing ultrasound",
    description: "The vision model is extracting clinically relevant image features.",
    tone: "info",
  },
  CLINICAL_ANALYSIS: {
    label: "Reviewing clinical data",
    description: "The clinical model is evaluating the structured case information.",
    tone: "info",
  },
  FUSION: {
    label: "Combining evidence",
    description: "Image and clinical representations are being combined.",
    tone: "info",
  },
  EXPLAINABILITY: {
    label: "Preparing explanation",
    description: "The system is generating traceable result context.",
    tone: "info",
  },
  COMPLETED: {
    label: "Completed",
    description: "The analysis result is ready for clinical review.",
    tone: "success",
  },
  FAILED: {
    label: "Analysis failed",
    description: "The request could not be completed and may be retried safely.",
    tone: "danger",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "The analysis request was cancelled before completion.",
    tone: "warning",
  },
};

export const ANALYSIS_POLL_INTERVAL_MS = 1_500;

export const ANALYSIS_PROGRESS_BY_STATUS: Record<AnalysisStatus, number> = {
  DRAFT: 0,
  READY: 0,
  QUEUED: 8,
  VALIDATING: 18,
  PREPROCESSING: 34,
  IMAGE_ANALYSIS: 52,
  CLINICAL_ANALYSIS: 68,
  FUSION: 82,
  EXPLAINABILITY: 94,
  COMPLETED: 100,
  FAILED: 100,
  CANCELLED: 100,
};
