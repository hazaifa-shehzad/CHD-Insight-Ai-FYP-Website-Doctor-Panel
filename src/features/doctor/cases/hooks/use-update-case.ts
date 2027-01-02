"use client";

import { casesApi } from "../api/cases.api";
import type { UpdateCaseInput } from "../types/case.types";
import { useCaseMutation } from "./use-case-mutation";

export function useUpdateCase() {
  return useCaseMutation<{
    caseId: string;
    input: UpdateCaseInput;
    version: string;
  }>(
    ({ caseId, input, version }) => casesApi.updateCase(caseId, input, version),
    ({ caseId }) => caseId,
  );
}
