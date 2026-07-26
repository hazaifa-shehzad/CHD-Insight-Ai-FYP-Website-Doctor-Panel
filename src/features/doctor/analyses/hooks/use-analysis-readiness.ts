"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useAnalysisReadiness(caseId: string | undefined) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId ?? "missing"),
    queryFn: async () => {
      const readiness = await analysesApi.getReadiness(caseId as string);
      if (readiness.ready) {
        await queryClient.invalidateQueries({
          queryKey: CASE_QUERY_KEYS.detail(caseId as string),
        });
        await queryClient.invalidateQueries({
          queryKey: CASE_QUERY_KEYS.lists(),
        });
      }
      return readiness;
    },
    enabled: Boolean(caseId),
    staleTime: 30_000,
  });
}
