"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { reportsApi } from "../api/reports.api";
import { REPORTS_QUERY_KEY } from "../constants/report.constants";
import type { Report } from "../types/report.types";

export const useGenerateReport = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: reportsApi.generate,
    onSuccess: (report: Report) => {
      queryClient.setQueryData([REPORTS_QUERY_KEY, report.id], report);
      void queryClient.invalidateQueries({ queryKey: [REPORTS_QUERY_KEY] });
    },
  });
};
