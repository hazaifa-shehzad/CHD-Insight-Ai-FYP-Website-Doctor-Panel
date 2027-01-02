"use client";

import { casesApi } from "../api/cases.api";
import type { ArchiveCaseInput } from "../types/case.types";
import { useCaseMutation } from "./use-case-mutation";

export function useArchiveCase() {
  return useCaseMutation<{ caseId: string; input: ArchiveCaseInput }>(
    ({ caseId, input }) => casesApi.archiveCase(caseId, input),
    ({ caseId }) => caseId,
  );
}
