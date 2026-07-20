"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCaseHistory } from "@/features/doctor/history/api/history.api";
import type { HistoryQuery } from "@/features/doctor/history/types/history.types";

export const historyQueryKeys = {
  all: ["doctor", "case-history"] as const,
  list: (query: HistoryQuery) => [...historyQueryKeys.all, query] as const,
};

export const useCaseHistory = (query: HistoryQuery) =>
  useQuery({
    queryKey: historyQueryKeys.list(query),
    queryFn: () => getCaseHistory(query),
    placeholderData: keepPreviousData,
  });
