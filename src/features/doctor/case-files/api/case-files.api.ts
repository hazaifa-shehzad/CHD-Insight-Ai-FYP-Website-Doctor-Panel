import { z } from "zod";
import { casesApi } from "@/features/cases/api/cases.api";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import {
  caseFileSchema,
  type CaseFileRecord,
  type UploadSupportingDocumentInput,
} from "../types/case-file.types";
import { downloadPrivateFile } from "../utils/download-private-file";

const documentsPath = (caseId: string) =>
  `/cases/${encodeURIComponent(caseId)}/documents`;
const documentPath = (caseId: string, fileId: string) =>
  `${documentsPath(caseId)}/${encodeURIComponent(fileId)}`;

function readDocument(
  response: { status: number; data: unknown },
  status: number,
  caseId: string,
) {
  const result = z.object({ data: caseFileSchema }).safeParse(response.data);
  if (
    response.status !== status ||
    !result.success ||
    result.data.data.caseId !== caseId
  )
    throw new ApiError("invalid", "The server did not confirm the document.");
  return result.data.data;
}

async function assertDocumentsEditable(caseId: string) {
  if (
    !getCasePermissions(await casesApi.getCase(caseId))
      .canChangeSupportingDocuments
  )
    throw new ApiError("http", "This case is now read-only.", 409);
}

function toFormData(input: UploadSupportingDocumentInput) {
  const body = new FormData();
  body.append("file", input.file);
  body.append("displayTitle", input.displayTitle);
  body.append("documentCategory", input.documentCategory);
  return body;
}

const trackUpload = (input: UploadSupportingDocumentInput) => ({
  signal: input.signal,
  onUploadProgress: ({ loaded, total }: { loaded: number; total?: number }) => {
    if (total) input.onProgress?.(Math.round((loaded / total) * 100));
  },
});

export const caseFilesApi = {
  async listSupportingDocuments(caseId: string, signal?: AbortSignal) {
    const response = await apiClient.get<unknown>(documentsPath(caseId), {
      signal,
    });
    const result = z
      .object({ data: z.array(caseFileSchema) })
      .safeParse(response.data);
    if (
      response.status !== 200 ||
      !result.success ||
      result.data.data.some((file) => file.caseId !== caseId)
    )
      throw new ApiError("invalid", "The document list could not be verified.");
    return result.data.data;
  },

  async uploadSupportingDocument(input: UploadSupportingDocumentInput) {
    await assertDocumentsEditable(input.caseId);
    const response = await apiClient.post<unknown>(
      documentsPath(input.caseId),
      toFormData(input),
      trackUpload(input),
    );
    return readDocument(response, 201, input.caseId);
  },

  async replaceSupportingDocument(
    fileId: string,
    input: UploadSupportingDocumentInput,
  ) {
    await assertDocumentsEditable(input.caseId);
    const response = await apiClient.put<unknown>(
      documentPath(input.caseId, fileId),
      toFormData(input),
      trackUpload(input),
    );
    return readDocument(response, 200, input.caseId);
  },

  async removeSupportingDocument(caseId: string, fileId: string) {
    await assertDocumentsEditable(caseId);
    const response = await apiClient.delete(documentPath(caseId, fileId));
    if (response.status !== 204)
      throw new ApiError("invalid", "The server did not confirm the removal.");
  },

  downloadSupportingDocument: (record: CaseFileRecord, signal?: AbortSignal) =>
    downloadPrivateFile(
      `${documentPath(record.caseId, record.fileId)}/download`,
      { mimeTypes: [record.mimeType], sizeBytes: record.fileSize },
      signal,
    ),
};
