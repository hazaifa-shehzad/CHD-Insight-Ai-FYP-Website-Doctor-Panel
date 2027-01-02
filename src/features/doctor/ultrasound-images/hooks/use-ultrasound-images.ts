"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { ultrasoundImagesApi } from "../api/ultrasound-images.api";
import type { StoredImage } from "../types/ultrasound-image.types";

export const ultrasoundImagesQueryKey = (caseId: string) =>
  ["ultrasound-images", caseId] as const;

export const ultrasoundImagesQuery = (caseId: string) =>
  queryOptions({
    queryKey: ultrasoundImagesQueryKey(caseId),
    queryFn: ({ signal }) => ultrasoundImagesApi.list(caseId, signal),
    enabled: caseId.length > 0,
    staleTime: 20_000,
    retry: false,
    networkMode: "always",
  });

export const useUltrasoundImages = (caseId: string) =>
  useQuery(ultrasoundImagesQuery(caseId));

/**
 * The bytes of one stored image, in memory only while something shows it. A stored
 * image never changes under the same id, and signing out removes every query.
 */
export const useStoredImage = (image: StoredImage) =>
  useQuery({
    queryKey: ["ultrasound-image-file", image.caseId, image.id],
    queryFn: ({ signal }) => ultrasoundImagesApi.download(image, signal),
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    networkMode: "always",
  });
