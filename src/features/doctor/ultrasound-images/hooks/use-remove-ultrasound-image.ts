"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";

export const useRemoveUltrasoundImage = (caseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (imageId: string) =>
      ultrasoundImagesApi.remove(caseId, imageId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ultrasoundImagesQueryKey(caseId),
      });
      toast.success(response.message);
    },
    onError: () => {
      toast.error("The ultrasound image could not be removed.");
    },
  });
};
