"use client";
import { analysesApi } from "../api/analyses.api";
import type { Analysis } from "../types/analysis.types";
import { useAnalysisSubmission } from "./use-start-analysis";

export function useRetryAnalysis(failed: Analysis) {
  return useAnalysisSubmission(
    failed.caseId,
    (reason: string | undefined, signal) =>
      analysesApi.retryAnalysis(
        { analysisId: failed.id, reason },
        failed,
        signal,
      ),
    failed.id,
  );
}
