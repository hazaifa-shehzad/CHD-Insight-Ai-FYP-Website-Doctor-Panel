"use client";

import { useQuery } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEYS } from "../constants/report.constants";

export const useReport = (reportId: string) =>
  useQuery({
    queryKey: REPORTS_QUERY_KEYS.detail(reportId),
    queryFn: ({ signal }) => reportsApi.getById(reportId, signal),
    staleTime: 60_000,
    retry: false,
    networkMode: "always",
  });

/** Finds the saved report of one analysis. It never creates one. */
export const useAnalysisReport = (analysisId: string) =>
  useQuery({
    queryKey: REPORTS_QUERY_KEYS.ofAnalysis(analysisId),
    queryFn: ({ signal }) => reportsApi.findLatest(analysisId, signal),
    staleTime: 0,
    retry: false,
    networkMode: "always",
  });
