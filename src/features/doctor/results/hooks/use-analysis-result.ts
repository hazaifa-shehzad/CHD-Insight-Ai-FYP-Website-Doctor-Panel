"use client";

import { useQuery } from "@tanstack/react-query";
import { resultsApi } from "@/features/results/api/results.api";
import { RESULT_QUERY_KEYS } from "@/features/results/constants/result.constants";

export function useAnalysisResult(analysisId: string | undefined) {
  return useQuery({
    queryKey: RESULT_QUERY_KEYS.detail(analysisId ?? "missing"),
    queryFn: () => resultsApi.getResult(analysisId as string),
    enabled: Boolean(analysisId),
    staleTime: 5 * 60_000,
  });
}
