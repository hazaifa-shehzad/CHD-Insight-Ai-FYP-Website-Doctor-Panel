import { ANALYSIS_PROGRESS_BY_STATUS } from "@/features/analyses/constants/analysis.constants";
import type { AnalysisStatus } from "@/features/analyses/types/analysis.types";

export function clampAnalysisProgress(progress: number): number {
  if (!Number.isFinite(progress)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(progress)));
}

export function calculateAnalysisProgress(
  status: AnalysisStatus,
  reportedProgress?: number,
): number {
  if (reportedProgress === undefined) {
    return ANALYSIS_PROGRESS_BY_STATUS[status];
  }

  return Math.max(
    ANALYSIS_PROGRESS_BY_STATUS[status],
    clampAnalysisProgress(reportedProgress),
  );
}
