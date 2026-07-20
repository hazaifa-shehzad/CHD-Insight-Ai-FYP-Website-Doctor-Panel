"use client";

import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";

export function useAnalysis(analysisId: string | undefined) {
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.detail(analysisId ?? "missing"),
    queryFn: () => analysesApi.getAnalysis(analysisId as string),
    enabled: Boolean(analysisId),
    staleTime: 15_000,
  });
}
