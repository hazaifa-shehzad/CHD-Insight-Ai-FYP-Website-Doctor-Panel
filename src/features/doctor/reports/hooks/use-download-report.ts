"use client";

import { useMutation } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { triggerReportDownload } from "../utils/report-download.utils";

export const useDownloadReport = () =>
  useMutation({
    mutationFn: reportsApi.download,
    onSuccess: triggerReportDownload,
  });
