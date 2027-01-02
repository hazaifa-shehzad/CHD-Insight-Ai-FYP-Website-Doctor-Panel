"use client";

import { useQuery } from "@tanstack/react-query";

import { casesApi } from "@/features/cases/api/cases.api";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";

export function useCase(caseId: string | null | undefined) {
  return useQuery({
    queryKey: CASE_QUERY_KEYS.detail(caseId ?? ""),
    queryFn: ({ signal }) => casesApi.getCase(caseId ?? "", signal),
    retry: false,
    networkMode: "always",
    enabled: Boolean(caseId),
    staleTime: 30_000,
  });
}
