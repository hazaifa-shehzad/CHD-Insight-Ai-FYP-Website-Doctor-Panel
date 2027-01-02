import type { AnalysisStatus } from "@/features/analyses/types/analysis.types";

export const ANALYSIS_QUERY_KEYS = {
  byCase: (caseId: string) => ["analyses", "case", caseId] as const,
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

export const PROCESSING_ANALYSIS_STATUSES: ReadonlySet<AnalysisStatus> =
  new Set([
    "QUEUED",
    "VALIDATING",
    "PREPROCESSING",
    "IMAGE_ANALYSIS",
    "CLINICAL_ANALYSIS",
    "FUSION",
    "EXPLAINABILITY",
  ]);

export const ANALYSIS_POLL_INTERVAL_MS = 3000;
