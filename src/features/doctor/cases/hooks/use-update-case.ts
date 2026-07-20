"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import type { UpdateCaseInput } from "@/features/cases/types/case.types";

interface UpdateCaseVariables {
  caseId: string;
  input: UpdateCaseInput;
}

export function useUpdateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, input }: UpdateCaseVariables) =>
      casesApi.updateCase(caseId, input),
    onSuccess: (updatedCase) => {
      queryClient.setQueryData(
        CASE_QUERY_KEYS.detail(updatedCase.id),
        updatedCase,
      );
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
    },
  });
}
