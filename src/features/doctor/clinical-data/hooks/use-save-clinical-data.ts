"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CanceledError } from "axios";
import { doctorSession } from "@/auth/doctor-session";
import { ApiError } from "@/lib/api-error";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { historyQueryKeys } from "@/features/doctor/history/hooks/use-case-history";
import { REPORTS_QUERY_KEYS } from "@/features/reports/constants/report.constants";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { clinicalDataApi } from "../api/clinical-data.api";
import type { SaveClinicalDataPayload } from "../types/clinical-data.types";
import type { ClinicalFieldDefinition } from "../types/clinical-field.types";
import { clinicalDataQueryKey } from "./use-clinical-data";

export function clinicalError(error: unknown, writing = false) {
  if (writing && uncertainWrite(error))
    return "The save could not be confirmed. Check the latest saved record before submitting again.";
  if (error instanceof ApiError) {
    if (error.status === 403 || error.status === 404)
      return "This case or action is unavailable. Check your access.";
    if (error.status === 409)
      return "The case or clinical record has changed. Review the saved record before continuing.";
    if (error.status === 422)
      return "Check your observations and selections. The server rejected the clinical data.";
    return error.message;
  }
  return "Clinical information could not be verified.";
}

export function useSaveClinicalData(
  caseId: string,
  fields: readonly ClinicalFieldDefinition[],
  version: string | null,
) {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (payload: SaveClinicalDataPayload) => {
      if (account.aborted) throw new CanceledError();
      const result = await clinicalDataApi.save(
        caseId,
        payload,
        fields,
        version,
      );
      if (account.aborted) throw new CanceledError();
      return result;
    },
    onSettled: (result, error) => {
      if (account.aborted) return;
      const key = clinicalDataQueryKey(caseId);
      if (result) {
        void client.cancelQueries({ queryKey: key });
        client.setQueryData(key, { data: result.data });
      } else if (
        uncertainWrite(error) ||
        (error instanceof ApiError &&
          [403, 404, 409].includes(error.status ?? 0))
      ) {
        void client.invalidateQueries({ queryKey: key });
      } else return;
      for (const queryKey of [
        CASE_QUERY_KEYS.detail(caseId),
        CASE_QUERY_KEYS.lists(),
        ANALYSIS_QUERY_KEYS.readiness(caseId),
        historyQueryKeys.all,
        [DASHBOARD_QUERY_KEY],
        REPORTS_QUERY_KEYS.all,
      ])
        void client.invalidateQueries({ queryKey });
    },
  });
}
