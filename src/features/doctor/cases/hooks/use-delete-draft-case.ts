"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useDeleteDraftCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: casesApi.deleteDraftCase,
    onSuccess: (_, caseId) => {
      queryClient.removeQueries({ queryKey: CASE_QUERY_KEYS.detail(caseId) });
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
    },
  });
}
