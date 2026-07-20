"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import type { UploadUltrasoundImageVariables } from "@/features/ultrasound-images/types/ultrasound-image.types";

export const useUploadUltrasoundImage = (caseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: UploadUltrasoundImageVariables) =>
      ultrasoundImagesApi.upload(caseId, variables),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ultrasoundImagesQueryKey(caseId),
      });
      toast.success(response.message);
    },
    onError: () => {
      toast.error("The ultrasound image could not be uploaded.");
    },
  });
};
