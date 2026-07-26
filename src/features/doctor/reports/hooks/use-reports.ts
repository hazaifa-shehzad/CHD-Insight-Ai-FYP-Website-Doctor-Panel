"use client";

import { useQuery } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEYS } from "../constants/report.constants";
import type { ReportFilters, ReportsResponse } from "../types/report.types";

export const useReports = (filters: ReportFilters) =>
  useQuery({
    queryKey: REPORTS_QUERY_KEYS.list(filters),
    queryFn: () => reportsApi.list(filters),
    staleTime: 60_000,
    placeholderData: (previousData: ReportsResponse | undefined) =>
      previousData,
  });
