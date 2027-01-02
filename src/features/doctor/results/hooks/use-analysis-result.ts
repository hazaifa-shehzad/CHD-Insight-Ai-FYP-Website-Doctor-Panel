"use client";
import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import type { Analysis } from "@/features/analyses/types/analysis.types";
import { ApiError } from "@/lib/api-error";
import { resultsApi } from "../api/results.api";
import { RESULT_QUERY_KEYS } from "../constants/result.constants";

/** The requested analysis belongs to the doctor, but it has no finished result. */
export class ResultNotReady extends ApiError {
  constructor(readonly attempt: Analysis) {
    super("invalid", "No matching completed result is available.");
  }
}

/** One prediction together with the attempt and saved inputs that produced it. */
export async function completedResult(
  analysisId: string,
  caseId?: string,
  signal?: AbortSignal,
) {
  const attempt = await analysesApi.getAnalysis(analysisId, signal);
  const inputs = attempt.inputSnapshot;
  const invalid = () =>
    new ApiError("invalid", "No matching completed result is available.");
  if (caseId && caseId !== attempt.caseId) throw invalid();
  if (attempt.status !== "COMPLETED") throw new ResultNotReady(attempt);
  if (!inputs) throw invalid();
  const result = await resultsApi.getResult(analysisId, signal);
  if (
    result.caseId !== attempt.caseId ||
    result.caseReference !== attempt.caseReference ||
    result.analysis.inputSnapshotId !== inputs.id ||
    result.model.preprocessingVersion !== inputs.clinicalPreprocessingVersion ||
    Date.parse(result.analysis.requestedAt) !== Date.parse(attempt.createdAt) ||
    Date.parse(result.analysis.completedAt) !==
      Date.parse(attempt.completedAt ?? "")
  )
    throw invalid();
  return { result, inputs, version: attempt.version };
}

export function useAnalysisResult(analysisId: string, caseId?: string) {
  return useQuery({
    queryKey: [...RESULT_QUERY_KEYS.detail(analysisId), caseId],
    queryFn: ({ signal }) => completedResult(analysisId, caseId, signal),
    retry: false,
    staleTime: 0,
    networkMode: "always",
    gcTime: 0,
  });
}
