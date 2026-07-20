"use client";

import { useQuery } from "@tanstack/react-query";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import {
  ANALYSIS_POLL_INTERVAL_MS,
  ANALYSIS_QUERY_KEYS,
} from "@/features/analyses/constants/analysis.constants";
import { isTerminalAnalysisStatus } from "@/features/analyses/utils/analysis-status.utils";

interface UseAnalysisStatusOptions {
  enabled?: boolean;
}

export function useAnalysisStatus(
  analysisId: string | undefined,
  options: UseAnalysisStatusOptions = {},
) {
  return useQuery({
    queryKey: ANALYSIS_QUERY_KEYS.status(analysisId ?? "missing"),
    queryFn: () => analysesApi.getStatus(analysisId as string),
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
