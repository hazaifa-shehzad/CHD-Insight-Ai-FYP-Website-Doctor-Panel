"use client";

import { useQuery } from "@tanstack/react-query";

import { explainabilityApi } from "../api/explainability.api";
import { EXPLAINABILITY_QUERY_KEY } from "../constants/explainability.constants";

export const useExplainability = (analysisId: string) =>
  useQuery({
    queryKey: [EXPLAINABILITY_QUERY_KEY, analysisId],
    queryFn: () => explainabilityApi.getByAnalysisId(analysisId),
    enabled: analysisId.trim().length > 0,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
