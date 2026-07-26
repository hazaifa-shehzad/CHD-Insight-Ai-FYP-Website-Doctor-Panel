"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import type { RetryAnalysisInput } from "@/features/analyses/types/analysis.types";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useRetryAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: RetryAnalysisInput) => analysesApi.retryAnalysis(input),
    onSuccess: (analysis) => {
      queryClient.setQueryData(
        ANALYSIS_QUERY_KEYS.detail(analysis.id),
        analysis,
      );
      queryClient.setQueryData(
        ANALYSIS_QUERY_KEYS.status(analysis.id),
        analysis,
      );
      void queryClient.invalidateQueries({
        queryKey: CASE_QUERY_KEYS.detail(analysis.caseId),
      });
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
      toast.success("Analysis restarted", {
        description: "The case has re-entered the processing workflow.",
      });
    },
    onError: () => {
      toast.error("Retry failed", {
        description: "The analysis could not be restarted. Please try again.",
      });
    },
  });
}
