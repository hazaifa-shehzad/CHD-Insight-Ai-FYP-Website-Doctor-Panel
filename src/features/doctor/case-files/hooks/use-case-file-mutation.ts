"use client";

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { CanceledError } from "axios";
import { doctorSession } from "@/auth/doctor-session";
import { ANALYSIS_QUERY_KEYS } from "@/features/analyses/constants/analysis.constants";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { historyQueryKeys } from "@/features/doctor/history/hooks/use-case-history";
import { ApiError } from "@/lib/api-error";

/** Lets the page around the lists wait while any file change is running. */
export const caseFileMutationKey = (caseId: string) =>
  ["case-file-change", caseId] as const;

/**
 * Every change to an image or document. It is sent once and never repeated
 * automatically. It counts as finished after the file list has been read again.
 */
export function useCaseFileMutation<Input, Result>(
  caseId: string,
  listKey: QueryKey,
  write: (input: Input) => Promise<Result>,
) {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  return useMutation({
    mutationKey: caseFileMutationKey(caseId),
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (input: Input) => {
      if (account.aborted) throw new CanceledError();
      const result = await write(input);
      if (account.aborted) throw new CanceledError();
      return result;
    },
    onSettled: async (_result, error) => {
      if (account.aborted) return;
      const outdated =
        error instanceof ApiError &&
        [403, 404, 409].includes(error.status ?? 0);
      if (error && !outdated && !uncertainWrite(error)) return;
      const list = client.invalidateQueries({ queryKey: listKey });
      for (const queryKey of [
        CASE_QUERY_KEYS.detail(caseId),
        CASE_QUERY_KEYS.lists(),
        ANALYSIS_QUERY_KEYS.readiness(caseId),
        historyQueryKeys.all,
        [DASHBOARD_QUERY_KEY],
      ])
        void client.invalidateQueries({ queryKey });
      await list;
    },
  });
}

export function fileError(error: unknown) {
  if (uncertainWrite(error))
    return "The change could not be confirmed. The list shows what is saved now.";
  return error instanceof ApiError
    ? error.message
    : "The request could not be completed.";
}
