import axios from "axios";
import { z } from "zod";

import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import { checkResponse } from "@/lib/api-response";

import type {
  CaseFileRecord,
  UploadSupportingDocumentInput,
} from "../types/case-file.types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 60_000,
});

const documentSchema = z.object({
  fileId: z.string().min(1),
  caseId: z.string().min(1),
  uploadStatus: z.enum(["QUEUED", "UPLOADING", "READY", "FAILED"]),
});

/** A stored document. A file the server marked as failed is not a success. */
const readStoredDocument = (payload: unknown): CaseFileRecord =>
  checkResponse<{ data: CaseFileRecord }>(
    payload,
    z.object({
      data: documentSchema.extend({
        uploadStatus: z.enum(["QUEUED", "UPLOADING", "READY"]),
      }),
    }),
    "The server did not confirm that the document was saved.",
  ).data;

const documentsPath = (caseId: string) =>
  `/cases/${encodeURIComponent(caseId)}/documents`;
const documentPath = (caseId: string, fileId: string) =>
  `${documentsPath(caseId)}/${encodeURIComponent(fileId)}`;

const assertDocumentsEditable = async (caseId: string): Promise<void> =>
  assertCaseWriteAllowed(
    await casesApi.getCase(caseId),
    "supporting_documents",
  );

function toFormData(input: UploadSupportingDocumentInput) {
  const body = new FormData();
  body.append("file", input.file);
  body.append("displayTitle", input.displayTitle);
  body.append("documentCategory", input.documentCategory);
  return body;
}

const trackUpload = (input: UploadSupportingDocumentInput) => ({
  onUploadProgress: ({ loaded, total }: { loaded: number; total?: number }) => {
    if (total) input.onProgress?.(Math.round((loaded / total) * 100));
  },
});

export const caseFilesApi = {
  async listSupportingDocuments(caseId: string): Promise<CaseFileRecord[]> {
    const response = await api.get<unknown>(documentsPath(caseId));
    return checkResponse<{ data: CaseFileRecord[] }>(
      response.data,
      z.object({ data: z.array(documentSchema) }),
      "The server did not return a valid document list.",
    ).data;
  },

  async uploadSupportingDocument(
    input: UploadSupportingDocumentInput,
  ): Promise<CaseFileRecord> {
    await assertDocumentsEditable(input.caseId);
    const response = await api.post<unknown>(
      documentsPath(input.caseId),
      toFormData(input),
      trackUpload(input),
    );
    return readStoredDocument(response.data);
  },

  async replaceSupportingDocument(
    fileId: string,
    input: UploadSupportingDocumentInput,
  ): Promise<CaseFileRecord> {
    await assertDocumentsEditable(input.caseId);
    const response = await api.put<unknown>(
      documentPath(input.caseId, fileId),
      toFormData(input),
      trackUpload(input),
    );
    return readStoredDocument(response.data);
  },

  async removeSupportingDocument(
    caseId: string,
    fileId: string,
  ): Promise<void> {
    await assertDocumentsEditable(caseId);
    const response = await api.delete(documentPath(caseId, fileId));
    if (response.status !== 204) {
      throw new Error("The server did not confirm that the document was removed.");
    }
  },

  async downloadSupportingDocument(record: CaseFileRecord): Promise<Blob> {
    const response = await api.get<Blob>(
      `${documentPath(record.caseId, record.fileId)}/download`,
      { responseType: "blob" },
    );
    if (!response.data.size) throw new Error("The document is empty.");
    return response.data;
  },
};
