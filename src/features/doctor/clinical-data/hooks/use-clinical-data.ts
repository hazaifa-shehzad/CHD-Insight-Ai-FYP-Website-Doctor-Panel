"use client";

import { useQuery } from "@tanstack/react-query";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";

export const clinicalDataQueryKey = (caseId: string) =>
  ["clinical-data", caseId] as const;

export const useClinicalData = (caseId: string) =>
  useQuery({
    queryKey: clinicalDataQueryKey(caseId),
    queryFn: () => clinicalDataApi.get(caseId),
    enabled: caseId.length > 0,
    staleTime: 30_000,
  });
