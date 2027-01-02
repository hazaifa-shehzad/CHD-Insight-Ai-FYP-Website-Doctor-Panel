"use client";

import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { caseFilesApi } from "../api/case-files.api";
import type { UploadSupportingDocumentInput } from "../types/case-file.types";
import { useCaseFileMutation } from "./use-case-file-mutation";

export const supportingDocumentsQuery = (caseId: string) =>
  queryOptions({
    queryKey: ["supporting-documents", caseId],
    queryFn: ({ signal }) =>
      caseFilesApi.listSupportingDocuments(caseId, signal),
    staleTime: 20_000,
    retry: false,
    networkMode: "always",
  });

export const useSupportingDocuments = (caseId: string) =>
  useQuery(supportingDocumentsQuery(caseId));

/** Upload a new document, or replace the one named by fileId. */
export const useSaveSupportingDocument = (caseId: string) =>
  useCaseFileMutation(
    caseId,
    supportingDocumentsQuery(caseId).queryKey,
    ({
      fileId,
      ...input
    }: Omit<UploadSupportingDocumentInput, "caseId"> & { fileId?: string }) =>
      fileId
        ? caseFilesApi.replaceSupportingDocument(fileId, { ...input, caseId })
        : caseFilesApi.uploadSupportingDocument({ ...input, caseId }),
  );

export const useRemoveSupportingDocument = (caseId: string) =>
  useCaseFileMutation(
    caseId,
    supportingDocumentsQuery(caseId).queryKey,
    (fileId: string) => caseFilesApi.removeSupportingDocument(caseId, fileId),
  );

/** Is this file on the server after its reply was lost? "unknown" when that can't be read. */
export function useFindDocument(caseId: string) {
  const client = useQueryClient();
  return async (checksum: string | undefined) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const records = await client.fetchQuery({
        ...supportingDocumentsQuery(caseId),
        staleTime: 0,
      });
      if (!checksum) return "unknown";
      return records.some((record) => record.checksum === checksum)
        ? "stored"
        : "absent";
    } catch {
      return "unknown";
    }
  };
}
