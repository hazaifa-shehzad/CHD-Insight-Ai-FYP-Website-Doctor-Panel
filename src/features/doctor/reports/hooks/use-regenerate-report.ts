"use client";

import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { doctorSession } from "@/auth/doctor-session";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { reportsApi } from "../api/reports.api";
import type { Report } from "../types/report.types";
import { refreshReports } from "./use-generate-report";

/** The request may or may not have made a new version. It must be checked, not repeated. */
export class UnconfirmedRegeneration extends Error {}

/** The request failed, and a reading of the saved reports shows no new version. */
export class RegenerationNotSaved extends Error {}

/**
 * Unlike the first report, every accepted request makes another version. After an
 * unknown outcome the next call therefore only looks for the new version.
 */
export const useRegenerateReport = ({
  id: reportId,
  analysisId,
}: Pick<Report, "id" | "analysisId">) => {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  const unconfirmedAfter = useRef<number | null>(null);

  const newerThan = async (version: number) => {
    const latest = await reportsApi
      .findLatest(analysisId, account)
      .catch(() => {
        account.throwIfAborted();
        throw new UnconfirmedRegeneration();
      });
    unconfirmedAfter.current = null;
    if (!latest || latest.reportVersion <= version)
      throw new RegenerationNotSaved();
    return latest;
  };

  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (reason: string) => {
      if (unconfirmedAfter.current !== null)
        return newerThan(unconfirmedAfter.current);
      const before = await reportsApi.findLatest(analysisId, account);
      const version = before?.reportVersion ?? 0;
      try {
        const report = await reportsApi.regenerate(
          { reportId, analysisId, reason },
          account,
        );
        account.throwIfAborted();
        return report;
      } catch (error) {
        account.throwIfAborted();
        if (!uncertainWrite(error)) throw error;
        unconfirmedAfter.current = version;
        return newerThan(version);
      }
    },
    onSettled: () => {
      if (!account.aborted) void refreshReports(client);
    },
  });
};
