"use client";

import { casesApi } from "../api/cases.api";
import { useCaseMutation } from "./use-case-mutation";

export function useCreateCase() {
  return useCaseMutation(casesApi.createCase);
}
