import axios from "axios";
import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";

import type {
  CaseFileRecord,
  UploadSupportingDocumentInput,
} from "../types/case-file.types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 60_000,
});

const documents = new Map<string, CaseFileRecord[]>();
const mockMode =
  !process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

const isNetworkUnavailable = (error: unknown) =>
  axios.isAxiosError(error) && !error.response;

async function withFallback<T>(
  request: () => Promise<T>,
  fallback: () => Promise<T> | T,
): Promise<T> {
  if (mockMode) return fallback();
  try {
    return await request();
  } catch (error) {
    if (!isNetworkUnavailable(error)) throw error;
    return fallback();
  }
}

function toFormData(input: UploadSupportingDocumentInput) {
  const body = new FormData();
  body.append("file", input.file);
  body.append("displayTitle", input.displayTitle);
  body.append("documentCategory", input.documentCategory);
  return body;
}

export const caseFilesApi = {
  listSupportingDocuments(caseId: string): Promise<CaseFileRecord[]> {
    return withFallback(
      async () => {
        const response = await api.get<{ data: CaseFileRecord[] }>(
          `/cases/${encodeURIComponent(caseId)}/documents`,
        );
        return response.data.data;
      },
      () => documents.get(caseId) ?? [],
    );
  },

  async uploadSupportingDocument(
    input: UploadSupportingDocumentInput,
  ): Promise<CaseFileRecord> {
    const clinicalCase = await casesApi.getCase(input.caseId);
    assertCaseWriteAllowed(clinicalCase, "supporting_documents");
    return withFallback(
      async () => {
        const response = await api.post<{ data: CaseFileRecord }>(
          `/cases/${encodeURIComponent(input.caseId)}/documents`,
          toFormData(input),
          {
            onUploadProgress: ({ loaded, total }) =>
              total && input.onProgress?.(Math.round((loaded / total) * 100)),
          },
        );
        return response.data.data;
      },
      () => {
        input.onProgress?.(100);
        const record: CaseFileRecord = {
          fileId: `document-${crypto.randomUUID()}`,
          caseId: input.caseId,
          category: "SUPPORTING_DOCUMENT",
          originalFilename: input.file.name,
          displayTitle: input.displayTitle,
          mimeType: input.file.type,
          fileSize: input.file.size,
          uploadedBy: "Current clinician",
          uploadedAt: new Date().toISOString(),
          uploadStatus: "READY",
          usedInAnalysis: false,
          readOnly: false,
          previewUrl: URL.createObjectURL(input.file),
          documentCategory: input.documentCategory,
        };
        documents.set(input.caseId, [
          ...(documents.get(input.caseId) ?? []),
          record,
        ]);
        return record;
      },
    );
  },

  async replaceSupportingDocument(
    fileId: string,
    input: UploadSupportingDocumentInput,
  ): Promise<CaseFileRecord> {
    const clinicalCase = await casesApi.getCase(input.caseId);
    assertCaseWriteAllowed(clinicalCase, "supporting_documents");
    return withFallback(
      async () => {
        const response = await api.put<{ data: CaseFileRecord }>(
          `/cases/${encodeURIComponent(input.caseId)}/documents/${encodeURIComponent(fileId)}`,
          toFormData(input),
        );
        return response.data.data;
      },
      () => {
        const current = documents.get(input.caseId) ?? [];
        const previous = current.find((item) => item.fileId === fileId);
        if (!previous || previous.readOnly) {
          throw new Error("This document cannot be replaced.");
        }
        if (previous.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(previous.previewUrl);
        }
        const replacement: CaseFileRecord = {
          ...previous,
          originalFilename: input.file.name,
          displayTitle: input.displayTitle,
          mimeType: input.file.type,
          fileSize: input.file.size,
          uploadedAt: new Date().toISOString(),
          previewUrl: URL.createObjectURL(input.file),
          documentCategory: input.documentCategory,
        };
        documents.set(
          input.caseId,
          current.map((item) => (item.fileId === fileId ? replacement : item)),
        );
        input.onProgress?.(100);
        return replacement;
      },
    );
  },

  async removeSupportingDocument(
    caseId: string,
    fileId: string,
  ): Promise<void> {
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "supporting_documents");
    return withFallback(
      async () => {
        await api.delete(
          `/cases/${encodeURIComponent(caseId)}/documents/${encodeURIComponent(fileId)}`,
        );
      },
      () => {
        const current = documents.get(caseId) ?? [];
        const removed = current.find((item) => item.fileId === fileId);
        if (removed?.readOnly) {
          throw new Error("Finalized attachments cannot be removed.");
        }
        if (removed?.previewUrl?.startsWith("blob:")) {
          URL.revokeObjectURL(removed.previewUrl);
        }
        documents.set(
          caseId,
          current.filter((item) => item.fileId !== fileId),
        );
      },
    );
  },

  downloadSupportingDocument(record: CaseFileRecord): Promise<Blob> {
    return withFallback(
      async () => {
        const response = await api.get<Blob>(
          `/cases/${encodeURIComponent(record.caseId)}/documents/${encodeURIComponent(record.fileId)}/download`,
          { responseType: "blob" },
        );
        return response.data;
      },
      async () => {
        if (!record.previewUrl) throw new Error("Document is unavailable.");
        const response = await fetch(record.previewUrl);
        return response.blob();
      },
    );
  },
};
