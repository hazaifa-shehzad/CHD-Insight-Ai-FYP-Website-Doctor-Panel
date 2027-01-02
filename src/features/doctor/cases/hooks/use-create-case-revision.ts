"use client";

import { casesApi } from "../api/cases.api";
import { useCaseMutation } from "./use-case-mutation";

export function useCreateCaseRevision() {
  return useCaseMutation(casesApi.createRevision, (id) => id, true);
}
