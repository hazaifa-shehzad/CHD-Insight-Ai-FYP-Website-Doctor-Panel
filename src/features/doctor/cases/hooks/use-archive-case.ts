"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import type { ArchiveCaseInput } from "@/features/cases/types/case.types";

interface ArchiveCaseVariables {
  caseId: string;
  input: ArchiveCaseInput;
}

export function useArchiveCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, input }: ArchiveCaseVariables) =>
      casesApi.archiveCase(caseId, input),
    onSuccess: (archivedCase) => {
      queryClient.setQueryData(
        CASE_QUERY_KEYS.detail(archivedCase.id),
        archivedCase,
      );
      void queryClient.invalidateQueries({ queryKey: CASE_QUERY_KEYS.lists() });
    },
  });
}
