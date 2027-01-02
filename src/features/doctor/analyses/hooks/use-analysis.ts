"use client";

import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";

export function useAnalysis(analysisId: string | undefined) {
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.detail(analysisId ?? "missing"),
    queryFn: ({ signal }) =>
      analysesApi.getAnalysis(analysisId as string, signal),
    enabled: Boolean(analysisId),
    staleTime: 0,
    retry: false,
    networkMode: "always",
  });
}
