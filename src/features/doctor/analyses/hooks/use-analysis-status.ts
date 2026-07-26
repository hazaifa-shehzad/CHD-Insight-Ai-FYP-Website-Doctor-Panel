"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import {
  ANALYSIS_POLL_INTERVAL_MS,
  ANALYSIS_QUERY_KEYS,
} from "@/features/analyses/constants/analysis.constants";
import { isTerminalAnalysisStatus } from "@/features/analyses/utils/analysis-status.utils";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

interface UseAnalysisStatusOptions {
  enabled?: boolean;
}

export function useAnalysisStatus(
  analysisId: string | undefined,
  options: UseAnalysisStatusOptions = {},
) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.status(analysisId ?? "missing"),
    queryFn: async () => {
      const analysis = await analysesApi.getStatus(analysisId as string);
      if (isTerminalAnalysisStatus(analysis.status)) {
        await queryClient.invalidateQueries({
          queryKey: CASE_QUERY_KEYS.detail(analysis.caseId),
        });
        await queryClient.invalidateQueries({
          queryKey: CASE_QUERY_KEYS.lists(),
        });
      }
      return analysis;
    },
    enabled: Boolean(analysisId) && (options.enabled ?? true),
    refetchInterval: (query) => {
      const analysis = query.state.data;
      return analysis && isTerminalAnalysisStatus(analysis.status)
        ? false
        : ANALYSIS_POLL_INTERVAL_MS;
    },
    refetchIntervalInBackground: false,
    retry: 2,
  });
}
