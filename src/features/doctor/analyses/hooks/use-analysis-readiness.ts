"use client";

import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";

export function useAnalysisReadiness(caseId: string | undefined) {
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId ?? "missing"),
    queryFn: () => analysesApi.getReadiness(caseId as string),
    enabled: Boolean(caseId),
    staleTime: 30_000,
  });
}
