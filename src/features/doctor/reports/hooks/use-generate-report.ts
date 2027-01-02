"use client";

import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import { doctorSession } from "@/auth/doctor-session";
import { notificationQueryKeys } from "@/features/notifications/hooks/use-notifications";
import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEYS } from "../constants/report.constants";

/** Resolves once the reports on screen have been read again. */
export function refreshReports(client: QueryClient) {
  void client.invalidateQueries({ queryKey: notificationQueryKeys.all });
  return client.invalidateQueries({ queryKey: REPORTS_QUERY_KEYS.all });
}

/**
 * Sent once and never repeated automatically. It stays pending until the saved
 * reports have been read again, so an unknown outcome is settled by that reading.
 */
export const useGenerateReport = (analysisId: string) => {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  return useMutation({
    mutationKey: ["generate-report", analysisId],
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async () => {
      const result = await reportsApi.generate({ analysisId }, account);
      account.throwIfAborted();
      return result;
    },
    onSettled: async () => {
      if (!account.aborted) await refreshReports(client);
    },
  });
};
