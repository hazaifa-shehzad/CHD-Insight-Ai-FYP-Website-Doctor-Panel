"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import type { StartAnalysisInput } from "@/features/analyses/types/analysis.types";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useStartAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: StartAnalysisInput) => analysesApi.startAnalysis(input),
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
        queryKey: ANALYSIS_QUERY_KEYS.readiness(analysis.caseId),
      });
      void queryClient.invalidateQueries({
        queryKey: CASE_QUERY_KEYS.detail(analysis.caseId),
      });
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
      toast.success("Analysis started", {
        description: "The case has been submitted to the clinical AI workflow.",
      });
    },
    onError: () => {
      toast.error("Unable to start analysis", {
        description: "Review the case readiness and try again.",
      });
    },
  });
}
