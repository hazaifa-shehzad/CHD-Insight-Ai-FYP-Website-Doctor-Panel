import axios from "axios";
import { z } from "zod";

import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import type {
  RemoveUltrasoundImageResponse,
  ReplaceUltrasoundImageVariables,
  UltrasoundImageRecord,
  UltrasoundImageResponse,
  UltrasoundImagesResponse,
  UploadUltrasoundImageVariables,
} from "@/features/ultrasound-images/types/ultrasound-image.types";
import { checkResponse } from "@/lib/api-response";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 60_000,
});

const imageSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  uploadStatus: z.literal("READY"),
  cardiacView: z.string().min(1),
  technicalValidationStatus: z.enum(["PENDING", "PASSED", "FAILED"]),
  clinicalValidationStatus: z.enum([
    "CONFIRMATION_REQUIRED",
    "CLINICIAN_CONFIRMED",
    "BACKEND_VALIDATED",
    "REJECTED",
  ]),
});

const readImage = (payload: unknown, message: string) =>
  checkResponse<UltrasoundImageResponse>(
    payload,
    z.object({ data: imageSchema, message: z.string().min(1) }),
    message,
  );

const imagesPath = (caseId: string) =>
  `/cases/${encodeURIComponent(caseId)}/images`;
const imagePath = (caseId: string, imageId: string) =>
  `${imagesPath(caseId)}/${encodeURIComponent(imageId)}`;

const assertImagesEditable = async (caseId: string): Promise<void> =>
  assertCaseWriteAllowed(await casesApi.getCase(caseId), "ultrasound_images");

const buildFormData = (variables: UploadUltrasoundImageVariables): FormData => {
  const formData = new FormData();
  formData.append("file", variables.file);
  formData.append("cardiacView", variables.cardiacView ?? variables.viewType ?? "UNKNOWN_OR_UNSUPPORTED");
  return formData;
};

const trackUpload = (variables: UploadUltrasoundImageVariables) => ({
  signal: variables.signal,
  onUploadProgress: ({ loaded, total }: { loaded: number; total?: number }) => {
    if (total) variables.onProgress?.(Math.round((loaded / total) * 100));
  },
});

export const ultrasoundImagesApi = {
  async list(caseId: string): Promise<UltrasoundImagesResponse> {
    const response = await api.get<unknown>(imagesPath(caseId));
    return checkResponse<UltrasoundImagesResponse>(
      response.data,
      z.object({ data: z.array(imageSchema) }),
      "The server did not return a valid image list.",
    );
  },

  async upload(
    caseId: string,
    variables: UploadUltrasoundImageVariables,
  ): Promise<UltrasoundImageResponse> {
    await assertImagesEditable(caseId);
    const response = await api.post<unknown>(
      imagesPath(caseId),
      buildFormData(variables),
      trackUpload(variables),
    );
    return readImage(
      response.data,
      "The server did not confirm that the image was uploaded.",
    );
  },

  async replace(
    caseId: string,
    variables: ReplaceUltrasoundImageVariables,
  ): Promise<UltrasoundImageResponse> {
    await assertImagesEditable(caseId);
    const response = await api.put<unknown>(
      imagePath(caseId, variables.imageId),
      buildFormData(variables),
      trackUpload(variables),
    );
    return readImage(
      response.data,
      "The server did not confirm that the image was replaced.",
    );
  },

  async remove(
    caseId: string,
    imageId: string,
  ): Promise<RemoveUltrasoundImageResponse> {
    await assertImagesEditable(caseId);
    const response = await api.delete<unknown>(imagePath(caseId, imageId));
    return checkResponse<RemoveUltrasoundImageResponse>(
      response.data,
      z.object({ message: z.string().min(1) }),
      "The server did not confirm that the image was removed.",
    );
  },

  async confirm(
    caseId: string,
    imageId: string,
    input: { cardiacView: UltrasoundImageRecord["cardiacView"]; fetalCardiacUltrasoundConfirmed: boolean; deIdentificationConfirmed: boolean; qualityConfirmed: boolean },
  ): Promise<UltrasoundImageResponse> {
    await assertImagesEditable(caseId);
    const response = await api.patch<unknown>(
      `${imagePath(caseId, imageId)}/confirmation`,
      input,
    );
    return readImage(
      response.data,
      "The server did not confirm the image check.",
    );
  },
};
