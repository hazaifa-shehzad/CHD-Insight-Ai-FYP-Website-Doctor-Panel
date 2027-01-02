"use client";
import { useRef, useState, useEffect } from "react";
import {
  useMutation,
  useIsMutating,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { doctorSession } from "@/auth/doctor-session";
import { CASE_QUERY_KEYS } from "@/features/cases/constants/case.constants";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import { historyQueryKeys } from "@/features/doctor/history/hooks/use-case-history";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";
import { REPORTS_QUERY_KEYS } from "@/features/reports/constants/report.constants";
import { RESULT_QUERY_KEYS } from "@/features/results/constants/result.constants";
import { ultrasoundImagesQueryKey } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { clinicalDataQueryKey } from "@/features/clinical-data/hooks/use-clinical-data";
import { ApiError } from "@/lib/api-error";
import { analysesApi, UnconfirmedSubmission } from "../api/analyses.api";
import { ANALYSIS_QUERY_KEYS as keys } from "../constants/analysis.constants";
import type {
  Analysis,
  AnalysisReadiness,
  StartAnalysisInput,
} from "../types/analysis.types";

export function refreshAnalysis(
  client: QueryClient,
  caseId: string,
  row?: Analysis,
) {
  if (row) {
    client.setQueryData(keys.detail(row.id), row);
    void client.invalidateQueries({
      queryKey: RESULT_QUERY_KEYS.detail(row.id),
    });
  }
  for (const queryKey of [
    keys.byCase(caseId),
    keys.readiness(caseId),
    CASE_QUERY_KEYS.detail(caseId),
    CASE_QUERY_KEYS.lists(),
    clinicalDataQueryKey(caseId),
    ultrasoundImagesQueryKey(caseId),
    [DASHBOARD_QUERY_KEY],
    historyQueryKeys.all,
    notificationQueryKeys.all,
    REPORTS_QUERY_KEYS.all,
  ]) {
    void client.invalidateQueries({ queryKey });
  }
}

export function analysisError(error: unknown) {
  if (!error) return undefined;
  if (error instanceof UnconfirmedSubmission) return error.message;
  if (error instanceof ApiError) {
    if (error.status === 409)
      return "The case, approved inputs or retry permission changed. Review the latest case before continuing.";
    return (
      error.message +
      (error.retryAfterSeconds
        ? " Wait " + error.retryAfterSeconds + " seconds."
        : "")
    );
  }
  return "The analysis information could not be verified. Refresh the case.";
}

export function useAnalysisSubmission<T>(
  caseId: string,
  send: (input: T, signal: AbortSignal) => Promise<Analysis>,
  previousId?: string,
) {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  const router = useRouter();
  const gate = useRef(false);
  const mutationKey = ["submit-analysis", caseId];
  const submitting = useIsMutating({ mutationKey }) > 0;
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(0), cooldown * 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  const mutation = useMutation({
    mutationKey,
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (input: T) => {
      account.throwIfAborted();
      const result = await send(input, account);
      account.throwIfAborted();
      return result;
    },
    onSettled: (result, error) => {
      if (account.aborted) return;
      if (error instanceof ApiError && error.retryAfterSeconds)
        setCooldown(error.retryAfterSeconds);
      if (error instanceof ApiError && error.status === 429) return;
      if (previousId) {
        // A rejected retry can mean that the saved attempt is no longer eligible.
        void client.invalidateQueries({
          queryKey: keys.detail(previousId),
          refetchType: result ? "none" : "active",
        });
      }
      refreshAnalysis(client, caseId, result);
    },
  });
  const uncertain = mutation.error instanceof UnconfirmedSubmission;
  async function submit(input: T) {
    if (
      gate.current ||
      uncertain ||
      cooldown ||
      client.isMutating({ mutationKey })
    )
      return;
    gate.current = true;
    try {
      await mutation.mutateAsync(input, {
        onSuccess: (row) => {
          if (!account.aborted)
            router.push("/doctor/analyses/" + row.id + "/processing");
        },
      });
    } catch {
      gate.current = false;
    }
  }
  return {
    submit,
    busy: submitting || mutation.isPending || mutation.isSuccess || uncertain,
    coolingDown: cooldown > 0,
    error: analysisError(mutation.error),
    uncertain,
  };
}

export function useStartAnalysis(caseId: string, reviewed?: AnalysisReadiness) {
  return useAnalysisSubmission(caseId, (input: StartAnalysisInput, signal) => {
    if (!reviewed) throw new Error();
    return analysesApi.startAnalysis(input, reviewed, signal);
  });
}
