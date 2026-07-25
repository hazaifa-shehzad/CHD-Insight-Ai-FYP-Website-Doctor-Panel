import axios from "axios";
import type {
  RemoveUltrasoundImageResponse,
  ReplaceUltrasoundImageVariables,
  UltrasoundImageRecord,
  UltrasoundImageResponse,
  UltrasoundImagesResponse,
  UploadUltrasoundImageVariables,
} from "@/features/ultrasound-images/types/ultrasound-image.types";
import { createImagePreview } from "@/features/ultrasound-images/utils/create-image-preview";
import { revokeImagePreview } from "@/features/ultrasound-images/utils/revoke-image-preview";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 60_000,
});

const mockStore = new Map<string, UltrasoundImageRecord[]>();
const isMockApiEnabled = (): boolean =>
  !process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
const isNetworkUnavailable = (error: unknown) =>
  axios.isAxiosError(error) && !error.response;

const createMockImage = async (
  caseId: string,
  variables: UploadUltrasoundImageVariables,
  existingId?: string,
): Promise<UltrasoundImageRecord> => {
  if (variables.signal?.aborted) throw new axios.CanceledError();
  variables.onProgress?.(15);
  const preview = await createImagePreview(variables.file);
  variables.onProgress?.(70);
  await new Promise((resolve) => window.setTimeout(resolve, 120));
  if (variables.signal?.aborted) throw new axios.CanceledError();
  variables.onProgress?.(100);
  const now = new Date().toISOString();
  const id = existingId ?? `image-${crypto.randomUUID()}`;

  return {
    id,
    fileId: id,
    caseId,
    displayName: variables.file.name,
    mimeType: variables.file.type,
    sizeBytes: variables.file.size,
    width: preview.width,
    height: preview.height,
    viewType: variables.viewType ?? "unclassified",
    url: preview.url,
    uploadedBy: "Current clinician",
    uploadStatus: "READY",
    usedInAnalysis: false,
    readOnly: false,
    uploadedAt: now,
    updatedAt: now,
  };
};

const buildFormData = (variables: UploadUltrasoundImageVariables): FormData => {
  const formData = new FormData();
  formData.append("file", variables.file);
  formData.append("viewType", variables.viewType ?? "unclassified");
  return formData;
};

export const ultrasoundImagesApi = {
  async list(caseId: string): Promise<UltrasoundImagesResponse> {
    if (isMockApiEnabled()) {
      return { data: mockStore.get(caseId) ?? [] };
    }

    try {
      const response = await api.get<UltrasoundImagesResponse>(
        `/cases/${caseId}/images`,
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      return { data: mockStore.get(caseId) ?? [] };
    }
  },

  async upload(
    caseId: string,
    variables: UploadUltrasoundImageVariables,
  ): Promise<UltrasoundImageResponse> {
    if (isMockApiEnabled()) {
      const image = await createMockImage(caseId, variables);
      mockStore.set(caseId, [...(mockStore.get(caseId) ?? []), image]);
      return { data: image, message: "Ultrasound image uploaded." };
    }

    try {
      const response = await api.post<UltrasoundImageResponse>(
        `/cases/${caseId}/images`,
        buildFormData(variables),
        {
          signal: variables.signal,
          onUploadProgress: (event) => {
            if (event.total)
              variables.onProgress?.(
                Math.round((event.loaded / event.total) * 100),
              );
          },
        },
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      const image = await createMockImage(caseId, variables);
      mockStore.set(caseId, [...(mockStore.get(caseId) ?? []), image]);
      return { data: image, message: "Ultrasound image uploaded." };
    }
  },

  async replace(
    caseId: string,
    variables: ReplaceUltrasoundImageVariables,
  ): Promise<UltrasoundImageResponse> {
    if (isMockApiEnabled()) {
      const currentImages = mockStore.get(caseId) ?? [];
      const existing = currentImages.find(
        (image) => image.id === variables.imageId,
      );
      if (!existing) {
        throw new Error("The ultrasound image no longer exists.");
      }

      const replacement = await createMockImage(
        caseId,
        variables,
        variables.imageId,
      );
      replacement.uploadedAt = existing.uploadedAt;
      revokeImagePreview(existing.url);
      mockStore.set(
        caseId,
        currentImages.map((image) =>
          image.id === variables.imageId ? replacement : image,
        ),
      );
      return { data: replacement, message: "Ultrasound image replaced." };
    }

    try {
      const response = await api.put<UltrasoundImageResponse>(
        `/cases/${caseId}/images/${variables.imageId}`,
        buildFormData(variables),
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      const currentImages = mockStore.get(caseId) ?? [];
      const existing = currentImages.find(
        (image) => image.id === variables.imageId,
      );
      if (!existing) throw new Error("The ultrasound image no longer exists.");
      const replacement = await createMockImage(
        caseId,
        variables,
        variables.imageId,
      );
      replacement.uploadedAt = existing.uploadedAt;
      revokeImagePreview(existing.url);
      mockStore.set(
        caseId,
        currentImages.map((image) =>
          image.id === variables.imageId ? replacement : image,
        ),
      );
      return { data: replacement, message: "Ultrasound image replaced." };
    }
  },

  async remove(
    caseId: string,
    imageId: string,
  ): Promise<RemoveUltrasoundImageResponse> {
    if (isMockApiEnabled()) {
      const currentImages = mockStore.get(caseId) ?? [];
      const image = currentImages.find((candidate) => candidate.id === imageId);
      revokeImagePreview(image?.url);
      mockStore.set(
        caseId,
        currentImages.filter((candidate) => candidate.id !== imageId),
      );
      return { message: "Ultrasound image removed." };
    }

    try {
      const response = await api.delete<RemoveUltrasoundImageResponse>(
        `/cases/${caseId}/images/${imageId}`,
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      const currentImages = mockStore.get(caseId) ?? [];
      const image = currentImages.find((candidate) => candidate.id === imageId);
      revokeImagePreview(image?.url);
      mockStore.set(
        caseId,
        currentImages.filter((candidate) => candidate.id !== imageId),
      );
      return { message: "Ultrasound image removed." };
    }
  },
};
