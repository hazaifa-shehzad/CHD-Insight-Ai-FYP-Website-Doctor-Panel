"use client";

import { useQuery } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEY } from "../constants/report.constants";

export const useReport = (reportId: string) =>
  useQuery({
    queryKey: [REPORTS_QUERY_KEY, reportId],
    queryFn: () => reportsApi.getById(reportId),
    enabled: reportId.trim().length > 0,
    staleTime: 60_000,
    retry: 1,
  });
