"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";

export const useRemoveUltrasoundImage = (caseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (imageId: string) =>
      ultrasoundImagesApi.remove(caseId, imageId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ultrasoundImagesQueryKey(caseId),
      });
      await queryClient.invalidateQueries({
        queryKey: ANALYSIS_QUERY_KEYS.readiness(caseId),
      });
      toast.success(response.message);
    },
    onError: (error) => {
      toast.error("The ultrasound image could not be removed.", {
        description: error instanceof Error ? error.message : undefined,
      });
    },
  });
};
