"use client";
import { useContext } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { doctorSession } from "@/auth/doctor-session";
import { ApiError } from "@/lib/api-error";
import { analysesApi } from "../api/analyses.api";
import {
  ANALYSIS_POLL_INTERVAL_MS,
  ANALYSIS_QUERY_KEYS as keys,
} from "../constants/analysis.constants";
import type { Analysis } from "../types/analysis.types";
import {
  isProcessingAnalysisStatus,
  isTerminalAnalysisStatus,
} from "../utils/analysis-status.utils";
import { refreshAnalysis } from "./use-start-analysis";

export function pollingDelay(row: Analysis | undefined, error: Error | null) {
  if (row && !isProcessingAnalysisStatus(row.status)) return false;
  if (!error) return ANALYSIS_POLL_INTERVAL_MS;
  if (
    !(error instanceof ApiError) ||
    !(
      [429, 500, 502, 503, 504].includes(error.status ?? 0) ||
      error.kind === "network" ||
      error.kind === "timeout"
    )
  )
    return false;
  return Math.max(10000, (error.retryAfterSeconds ?? 0) * 1000);
}

export function useAnalysisStatus(analysisId: string, caseId?: string) {
  const client = useQueryClient();
  const visible = useContext(WorkspaceVisible);
  const account = doctorSession(client).accountSignal;
  return useQuery({
    queryKey: keys.status(analysisId),
    queryFn: async ({ signal }) => {
      const row = await analysesApi.getStatus(analysisId, signal);
      signal.throwIfAborted();
      account.throwIfAborted();
      const previous = client.getQueryData<Analysis>(keys.detail(analysisId));
      if (
        (caseId && caseId !== row.caseId) ||
        (previous && previous.caseId !== row.caseId)
      )
        throw new ApiError("invalid", "The analysis does not match this case.");
      if (
        previous &&
        isTerminalAnalysisStatus(previous.status) &&
        previous.status !== row.status
      )
        return previous;
      if (isTerminalAnalysisStatus(row.status)) {
        if (!previous || previous.status !== row.status)
          refreshAnalysis(client, row.caseId, row);
        else client.setQueryData(keys.detail(row.id), row);
      } else client.setQueryData(keys.detail(row.id), row);
      return row;
    },
    enabled: visible && !account.aborted && !!analysisId,
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchInterval: (q) => pollingDelay(q.state.data, q.state.error),
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: (q) =>
      !q.state.error && pollingDelay(q.state.data, null) !== false,
    refetchOnReconnect: (q) =>
      !(q.state.error instanceof ApiError && q.state.error.retryAfterSeconds) &&
      pollingDelay(q.state.data, q.state.error) !== false,
  });
}
