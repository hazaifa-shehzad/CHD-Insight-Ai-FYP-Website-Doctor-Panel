import {
  PROCESSING_ANALYSIS_STATUSES,
  TERMINAL_ANALYSIS_STATUSES,
} from "@/features/analyses/constants/analysis.constants";
import type { AnalysisStatus } from "@/features/analyses/types/analysis.types";

export function isTerminalAnalysisStatus(status: AnalysisStatus): boolean {
  return TERMINAL_ANALYSIS_STATUSES.has(status);
}

export function isProcessingAnalysisStatus(status: AnalysisStatus): boolean {
  return PROCESSING_ANALYSIS_STATUSES.has(status);
}

export function getAnalysisResultHref(analysisId: string): string {
  return `/doctor/analyses/${encodeURIComponent(analysisId)}/results`;
}

/** Progress, failure or completion of exactly this attempt. */
export function getAnalysisStatusHref(analysisId: string): string {
  return `/doctor/analyses/${encodeURIComponent(analysisId)}/processing`;
}
