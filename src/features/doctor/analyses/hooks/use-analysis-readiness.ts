"use client";
import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "../api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "../constants/analysis.constants";

export function useAnalysisReadiness(caseId: string) {
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId),
    queryFn: ({ signal }) => analysesApi.getReadiness(caseId, signal),
    staleTime: 0,
    retry: false,
    networkMode: "always",
    refetchOnWindowFocus: true,
  });
}
