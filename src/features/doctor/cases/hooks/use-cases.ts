"use client";

import { useQuery } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import type { CaseListQuery } from "@/features/cases/types/case.types";

export function useCases(query: CaseListQuery) {
  return useQuery({
    queryKey: CASE_QUERY_KEYS.list(query),
    queryFn: () => casesApi.getCases(query),
    placeholderData: (previousData) => previousData,
    staleTime: 30_000,
  });
}
