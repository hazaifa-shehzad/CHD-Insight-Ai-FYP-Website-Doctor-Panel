"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";
import { clinicalDataQueryKey } from "@/features/clinical-data/hooks/use-clinical-data";
import type { SaveClinicalDataPayload } from "@/features/clinical-data/types/clinical-data.types";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { REPORTS_QUERY_KEY } from "@/features/reports/constants/report.constants";

interface UseSaveClinicalDataOptions {
  onSuccess?: (mode: SaveClinicalDataPayload["mode"]) => void;
}

export const useSaveClinicalData = (
  caseId: string,
  options: UseSaveClinicalDataOptions = {},
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveClinicalDataPayload) =>
      clinicalDataApi.save(caseId, payload),
    onSuccess: async (response, variables) => {
      await queryClient.invalidateQueries({
        queryKey: clinicalDataQueryKey(caseId),
      });
      await queryClient.invalidateQueries({
        queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId),
      });
      await queryClient.invalidateQueries({
        queryKey: CASE_QUERY_KEYS.lists(),
      });
      await queryClient.invalidateQueries({
        queryKey: [REPORTS_QUERY_KEY],
      });
      toast.success(response.message);
      options.onSuccess?.(variables.mode);
    },
    onError: (error) => {
      toast.error(
        "Clinical data could not be saved.",
        {
          description:
            error instanceof Error
              ? error.message
              : "Review the form and try again.",
        },
      );
    },
  });
};
