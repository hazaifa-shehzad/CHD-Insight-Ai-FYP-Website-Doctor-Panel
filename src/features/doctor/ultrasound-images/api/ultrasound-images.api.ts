import { z } from "zod";
import { casesApi } from "@/features/cases/api/cases.api";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";
import { downloadPrivateFile } from "@/features/doctor/case-files/utils/download-private-file";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import {
  imageConfirmationSchema,
  ultrasoundImageSchema,
} from "../schemas/ultrasound-image.schema";
import type {
  ImageConfirmation,
  ReplaceUltrasoundImageVariables,
  StoredImage,
  UploadUltrasoundImageVariables,
} from "../types/ultrasound-image.types";

const imagesPath = (caseId: string) =>
  `/cases/${encodeURIComponent(caseId)}/images`;
const imagePath = (caseId: string, imageId: string) =>
  `${imagesPath(caseId)}/${encodeURIComponent(imageId)}`;

function readImage(
  response: { status: number; data: unknown },
  status: number,
  caseId: string,
) {
  const result = z
    .object({ data: ultrasoundImageSchema })
    .safeParse(response.data);
  if (
    response.status !== status ||
    !result.success ||
    result.data.data.caseId !== caseId
  )
    throw new ApiError("invalid", "The server did not confirm the change.");
  return result.data.data;
}

async function assertImagesEditable(caseId: string) {
  if (
    !getCasePermissions(await casesApi.getCase(caseId))
      .canChangeUltrasoundImages
  )
    throw new ApiError("http", "This case is now read-only.", 409);
}

function buildFormData(file: File) {
  const formData = new FormData();
  // The original bytes. The heart view is chosen when the doctor confirms the
  // image, so a new or replacement file never inherits an earlier answer.
  formData.append("file", file);
  formData.append("cardiacView", "UNKNOWN_OR_UNSUPPORTED");
  return formData;
}

const trackUpload = (input: UploadUltrasoundImageVariables) => ({
  signal: input.signal,
  onUploadProgress: ({ loaded, total }: { loaded: number; total?: number }) => {
    if (total) input.onProgress?.(Math.round((loaded / total) * 100));
  },
});

export const ultrasoundImagesApi = {
  async list(caseId: string, signal?: AbortSignal) {
    const response = await apiClient.get<unknown>(imagesPath(caseId), {
      signal,
    });
    const result = z
      .object({ data: z.array(ultrasoundImageSchema) })
      .safeParse(response.data);
    if (
      response.status !== 200 ||
      !result.success ||
      result.data.data.some((image) => image.caseId !== caseId)
    )
      throw new ApiError("invalid", "The image list could not be verified.");
    return result.data.data;
  },

  async upload(caseId: string, input: UploadUltrasoundImageVariables) {
    await assertImagesEditable(caseId);
    const response = await apiClient.post<unknown>(
      imagesPath(caseId),
      buildFormData(input.file),
      trackUpload(input),
    );
    return readImage(response, 201, caseId);
  },

  async replace(caseId: string, input: ReplaceUltrasoundImageVariables) {
    await assertImagesEditable(caseId);
    const response = await apiClient.put<unknown>(
      imagePath(caseId, input.imageId),
      buildFormData(input.file),
      trackUpload(input),
    );
    return readImage(response, 200, caseId);
  },

  async remove(caseId: string, imageId: string) {
    await assertImagesEditable(caseId);
    const response = await apiClient.delete<unknown>(
      imagePath(caseId, imageId),
    );
    if (
      response.status !== 200 ||
      !z.object({ message: z.string().min(1) }).safeParse(response.data).success
    )
      throw new ApiError("invalid", "The server did not confirm the removal.");
  },

  async confirm(caseId: string, imageId: string, input: ImageConfirmation) {
    await assertImagesEditable(caseId);
    const response = await apiClient.patch<unknown>(
      `${imagePath(caseId, imageId)}/confirmation`,
      imageConfirmationSchema.parse(input),
    );
    const saved = readImage(response, 200, caseId);
    if (saved.id !== imageId)
      throw new ApiError("invalid", "The server did not confirm the change.");
    return saved;
  },

  download: (image: StoredImage, signal?: AbortSignal) =>
    downloadPrivateFile(
      `${imagePath(image.caseId, image.id)}/download`,
      { mimeTypes: ["image/png", "image/jpeg"], sizeBytes: image.sizeBytes },
      signal,
    ),
};
