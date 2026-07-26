"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { REPORTS_QUERY_KEY } from "@/features/reports/constants/report.constants";

export function useRestoreCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (caseId: string) => casesApi.restoreCase(caseId),
    onSuccess: (restoredCase) => {
      queryClient.setQueryData(
        CASE_QUERY_KEYS.detail(restoredCase.id),
        restoredCase,
      );
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
      void queryClient.invalidateQueries({ queryKey: [REPORTS_QUERY_KEY] });
    },
  });
}
