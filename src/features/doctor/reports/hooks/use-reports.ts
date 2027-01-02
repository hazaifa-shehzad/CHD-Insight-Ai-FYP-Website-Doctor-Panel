"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEYS } from "../constants/report.constants";
import type { ReportFilters } from "../types/report.types";

export const useReports = (filters: ReportFilters) =>
  useQuery({
    queryKey: REPORTS_QUERY_KEYS.list(filters),
    queryFn: ({ signal }) => reportsApi.list(filters, signal),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
