"use client";

import { casesApi } from "../api/cases.api";
import { useCaseMutation } from "./use-case-mutation";

export function useRestoreCase() {
  return useCaseMutation(casesApi.restoreCase, (id) => id);
}
