"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useCreateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: casesApi.createCase,
    onSuccess: (createdCase) => {
      queryClient.setQueryData(
        CASE_QUERY_KEYS.detail(createdCase.id),
        createdCase,
      );
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
    },
  });
}
