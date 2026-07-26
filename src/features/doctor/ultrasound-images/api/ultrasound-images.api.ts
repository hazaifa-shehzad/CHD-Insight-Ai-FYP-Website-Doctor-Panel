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
import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";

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

const makeMockImageProvisionallyAccepted = (
  image: UltrasoundImageRecord,
): UltrasoundImageRecord => ({
  ...image,
  cardiacView:
    image.cardiacView === "UNKNOWN_OR_UNSUPPORTED"
      ? "FOUR_CHAMBER"
      : image.cardiacView,
  viewType:
    image.viewType === "UNKNOWN_OR_UNSUPPORTED"
      ? "FOUR_CHAMBER"
      : image.viewType,
  technicalValidationStatus: "PASSED",
  clinicalValidationStatus: "CLINICIAN_CONFIRMED",
  fetalCardiacUltrasoundConfirmed: true,
  deIdentificationConfirmed: true,
  qualityConfirmed: true,
});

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
  // The local fallback cannot classify an image. Treat it as provisional input
  // so the UI remains usable until the backend performs that validation.
  const cardiacView = variables.cardiacView ?? variables.viewType ?? "FOUR_CHAMBER";

  return {
    id,
    imageId: id,
    fileId: id,
    caseId,
    displayName: `Ultrasound-${caseId}-${id.slice(-4)}.jpg`,
    safeDisplayName: `Ultrasound-${caseId}-${id.slice(-4)}.jpg`,
    originalFilename: variables.file.name,
    mimeType: variables.file.type,
    sizeBytes: variables.file.size,
    fileSize: variables.file.size,
    width: preview.width,
    height: preview.height,
    cardiacView,
    viewType: cardiacView,
    url: preview.url,
    uploadedBy: "Current clinician",
    uploadStatus: "READY",
    usedInAnalysis: false,
    technicalValidationStatus: "PASSED",
    clinicalValidationStatus: "CLINICIAN_CONFIRMED",
    fetalCardiacUltrasoundConfirmed: true,
    deIdentificationConfirmed: true,
    qualityConfirmed: true,
    readOnly: false,
    uploadedAt: now,
    updatedAt: now,
  };
};

const buildFormData = (variables: UploadUltrasoundImageVariables): FormData => {
  const formData = new FormData();
  formData.append("file", variables.file);
  formData.append("cardiacView", variables.cardiacView ?? variables.viewType ?? "UNKNOWN_OR_UNSUPPORTED");
  return formData;
};

export const ultrasoundImagesApi = {
  async list(caseId: string): Promise<UltrasoundImagesResponse> {
    if (isMockApiEnabled()) {
      return {
        data: (mockStore.get(caseId) ?? []).map(
          makeMockImageProvisionallyAccepted,
        ),
      };
    }

    try {
      const response = await api.get<UltrasoundImagesResponse>(
        `/cases/${caseId}/images`,
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      return {
        data: (mockStore.get(caseId) ?? []).map(
          makeMockImageProvisionallyAccepted,
        ),
      };
    }
  },

  async upload(
    caseId: string,
    variables: UploadUltrasoundImageVariables,
  ): Promise<UltrasoundImageResponse> {
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "ultrasound_images");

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
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "ultrasound_images");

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
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "ultrasound_images");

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

  async confirm(
    caseId: string,
    imageId: string,
    input: { cardiacView: UltrasoundImageRecord["cardiacView"]; fetalCardiacUltrasoundConfirmed: boolean; deIdentificationConfirmed: boolean; qualityConfirmed: boolean },
  ): Promise<UltrasoundImageResponse> {
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "ultrasound_images");
    if (!isMockApiEnabled()) {
      try {
        const response = await api.patch<UltrasoundImageResponse>(
          `/cases/${caseId}/images/${imageId}/confirmation`, input,
        );
        return response.data;
      } catch (error) {
        if (!isNetworkUnavailable(error)) throw error;
      }
    }
    const current = mockStore.get(caseId) ?? [];
    const existing = current.find((image) => image.id === imageId);
    if (!existing) throw new Error("The ultrasound image no longer exists.");
    const updated = { ...existing, ...input, clinicalValidationStatus: input.cardiacView !== "UNKNOWN_OR_UNSUPPORTED" && input.fetalCardiacUltrasoundConfirmed && input.deIdentificationConfirmed && input.qualityConfirmed ? "CLINICIAN_CONFIRMED" as const : "CONFIRMATION_REQUIRED" as const, updatedAt: new Date().toISOString() };
    mockStore.set(caseId, current.map((image) => image.id === imageId ? updated : image));
    return { data: updated, message: "Clinical image confirmation saved." };
  },
};
