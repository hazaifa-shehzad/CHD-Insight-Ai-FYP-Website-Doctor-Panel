"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { caseFilesApi } from "../api/case-files.api";
import type { UploadSupportingDocumentInput } from "../types/case-file.types";

const key = (caseId: string) =>
  ["cases", caseId, "supporting-documents"] as const;

export const useSupportingDocuments = (caseId: string) =>
  useQuery({
    queryKey: key(caseId),
    queryFn: () => caseFilesApi.listSupportingDocuments(caseId),
  });

export function useUploadSupportingDocument(caseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<UploadSupportingDocumentInput, "caseId">) =>
      caseFilesApi.uploadSupportingDocument({ ...input, caseId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(caseId) }),
  });
}

export function useRemoveSupportingDocument(caseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) =>
      caseFilesApi.removeSupportingDocument(caseId, fileId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(caseId) }),
  });
}

export function useReplaceSupportingDocument(caseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      fileId,
      input,
    }: {
      fileId: string;
      input: Omit<UploadSupportingDocumentInput, "caseId">;
    }) => caseFilesApi.replaceSupportingDocument(fileId, { ...input, caseId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(caseId) }),
  });
}
