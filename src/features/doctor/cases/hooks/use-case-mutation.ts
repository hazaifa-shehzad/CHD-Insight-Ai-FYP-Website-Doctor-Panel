"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CanceledError } from "axios";
import { ApiError } from "@/lib/api-error";
import { doctorSession } from "@/auth/doctor-session";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { clinicalDataQueryKey } from "@/features/clinical-data/hooks/use-clinical-data";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { historyQueryKeys } from "@/features/doctor/history/hooks/use-case-history";
import { REPORTS_QUERY_KEYS } from "@/features/reports/constants/report.constants";
import { casesApi } from "../api/cases.api";
import {
  CASE_QUERY_KEYS,
  DEFAULT_CASE_QUERY,
} from "../constants/case.constants";
import type { ClinicalCase } from "../types/case.types";
import { uncertainWrite } from "../utils/case-errors";

export function useCaseMutation<T>(
  write: (variables: T) => Promise<ClinicalCase>,
  existingId?: (variables: T) => string,
  revision = false,
) {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;

  return useMutation({
    retry: false,
    networkMode: "always",
    gcTime: 0,
    mutationFn: async (variables: T) => {
      if (account.aborted) throw new CanceledError();
      const result = await write(variables);
      if (account.aborted) throw new CanceledError();
      return result;
    },
    onSettled: (saved, error, variables) => {
      if (account.aborted) return;
      const uncertain = error && uncertainWrite(error);
      const rejected =
        error instanceof ApiError &&
        [403, 404, 409].includes(error.status ?? 0);
      if (!saved && !uncertain && !rejected) return;

      const id = existingId?.(variables);
      if (saved) {
        const queryKey = CASE_QUERY_KEYS.detail(saved.id);
        void client.cancelQueries({ queryKey });
        client.setQueryData(queryKey, saved);
      } else if (id) {
        void client.invalidateQueries({ queryKey: CASE_QUERY_KEYS.detail(id) });
      }
      for (const queryKey of [
        CASE_QUERY_KEYS.lists(),
        [DASHBOARD_QUERY_KEY],
        historyQueryKeys.all,
        ...(id && !revision
          ? [
              clinicalDataQueryKey(id),
              ANALYSIS_QUERY_KEYS.readiness(id),
              REPORTS_QUERY_KEYS.all,
            ]
          : []),
      ]) {
        void client.invalidateQueries({ queryKey });
      }
      // A create or revision may have committed even if its reply was lost.
      if ((!id || revision) && uncertain) {
        void client.prefetchQuery({
          queryKey: CASE_QUERY_KEYS.list(DEFAULT_CASE_QUERY),
          queryFn: ({ signal }) =>
            casesApi.getCases(DEFAULT_CASE_QUERY, signal),
          retry: false,
          networkMode: "always",
        });
      }
    },
  });
}
