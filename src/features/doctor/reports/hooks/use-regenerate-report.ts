"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEYS } from "../constants/report.constants";
import type { Report } from "../types/report.types";

export const useRegenerateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reportsApi.regenerate,
    onSuccess: (report: Report) => {
      queryClient.setQueryData(REPORTS_QUERY_KEYS.detail(report.id), report);
      void queryClient.invalidateQueries({ queryKey: REPORTS_QUERY_KEYS.all });
    },
  });
};
