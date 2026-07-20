"use client";

import { useQuery } from "@tanstack/react-query";
import { ultrasoundImagesApi } from "@/features/ultrasound-images/api/ultrasound-images.api";

export const ultrasoundImagesQueryKey = (caseId: string) =>
  ["ultrasound-images", caseId] as const;

export const useUltrasoundImages = (caseId: string) =>
  useQuery({
    queryKey: ultrasoundImagesQueryKey(caseId),
    queryFn: () => ultrasoundImagesApi.list(caseId),
    enabled: caseId.length > 0,
    staleTime: 20_000,
  });
