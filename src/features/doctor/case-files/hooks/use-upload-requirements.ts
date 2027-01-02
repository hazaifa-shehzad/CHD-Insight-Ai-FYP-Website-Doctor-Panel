"use client";

import { useQuery } from "@tanstack/react-query";
import { uploadRequirementsApi } from "@/features/ultrasound-images/api/upload-requirements.api";

export const uploadRequirementsQueryKey = ["upload-requirements"] as const;

export const useUploadRequirements = () =>
  useQuery({
    queryKey: uploadRequirementsQueryKey,
    queryFn: ({ signal }) => uploadRequirementsApi.get(signal),
    staleTime: 300_000,
    retry: false,
    networkMode: "always",
  });
