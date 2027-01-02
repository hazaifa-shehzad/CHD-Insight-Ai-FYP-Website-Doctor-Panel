"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { doctorSession } from "@/auth/doctor-session";
import { reportsApi } from "../api/reports.api";
import { triggerReportDownload } from "../utils/report-download.utils";

export const useDownloadReport = () => {
  const account = doctorSession(useQueryClient()).accountSignal;
  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (reportId: string) => {
      const file = await reportsApi.download(reportId, account);
      account.throwIfAborted();
      triggerReportDownload(file);
    },
  });
};
