"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useCreateCaseRevision() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (caseId: string) => casesApi.createRevision(caseId),
    onSuccess: (revision) => {
      queryClient.setQueryData(CASE_QUERY_KEYS.detail(revision.id), revision);
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
    },
  });
}
