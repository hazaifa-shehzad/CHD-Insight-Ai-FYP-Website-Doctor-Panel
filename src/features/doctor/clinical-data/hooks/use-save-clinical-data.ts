"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { clinicalDataApi } from "@/features/clinical-data/api/clinical-data.api";
import { clinicalDataQueryKey } from "@/features/clinical-data/hooks/use-clinical-data";
import type { SaveClinicalDataPayload } from "@/features/clinical-data/types/clinical-data.types";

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
      toast.success(response.message);
      options.onSuccess?.(variables.mode);
    },
    onError: () => {
      toast.error(
        "Clinical data could not be saved. Review the form and try again.",
      );
    },
  });
};
