import {
  ANALYSIS_STATUS_META,
  PROCESSING_ANALYSIS_STATUSES,
  TERMINAL_ANALYSIS_STATUSES,
} from "@/features/analyses/constants/analysis.constants";
import type {
  AnalysisStatus,
  AnalysisStatusMeta,
} from "@/features/analyses/types/analysis.types";

export function isTerminalAnalysisStatus(status: AnalysisStatus): boolean {
  return TERMINAL_ANALYSIS_STATUSES.has(status);
}

export function isProcessingAnalysisStatus(status: AnalysisStatus): boolean {
  return PROCESSING_ANALYSIS_STATUSES.has(status);
}

export function getAnalysisStatusMeta(
  status: AnalysisStatus,
): AnalysisStatusMeta {
  return ANALYSIS_STATUS_META[status];
}

export function getAnalysisResultHref(analysisId: string): string {
  return `/doctor/analyses/${encodeURIComponent(analysisId)}/results`;
}
