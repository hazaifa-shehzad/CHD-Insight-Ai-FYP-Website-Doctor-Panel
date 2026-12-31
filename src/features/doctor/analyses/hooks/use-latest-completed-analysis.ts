"use client";

import { useQuery } from "@tanstack/react-query";

import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";

/** The newest analysis the server marked as completed, or null when there is none. */
export function useLatestCompletedAnalysis(caseId: string) {
  return useQuery({
    queryKey: [...ANALYSIS_QUERY_KEYS.all, "case", caseId],
    queryFn: () => analysesApi.listByCase(caseId),
    select: (analyses) =>
      analyses
        .filter(({ status }) => status === "COMPLETED")
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null,
  });
}
