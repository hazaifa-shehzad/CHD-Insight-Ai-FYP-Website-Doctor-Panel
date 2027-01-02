"use client";
import { useQuery } from "@tanstack/react-query";
import { clinicalDataApi } from "../api/clinical-data.api";
import {
  bindClinicalFields,
  clinicalSchemaApi,
} from "../api/clinical-schema.api";

export const clinicalDataQueryKey = (caseId: string) =>
  ["clinical-data", caseId] as const;

export function useClinicalData(caseId: string) {
  return useQuery({
    queryKey: clinicalDataQueryKey(caseId),
    queryFn: ({ signal }) => clinicalDataApi.get(caseId, signal),
    enabled: Boolean(caseId),
    staleTime: 30_000,
    retry: false,
    networkMode: "always",
  });
}

export function useClinicalFields() {
  return useQuery({
    queryKey: ["clinical-field-definitions"],
    queryFn: async ({ signal }) => {
      const [schema, history] = await Promise.all([
        clinicalSchemaApi.getSchema(signal),
        clinicalSchemaApi.getHistoryOptions(signal),
      ]);
      return bindClinicalFields(schema, history);
    },
    staleTime: 300_000,
    retry: false,
    networkMode: "always",
  });
}
