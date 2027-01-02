"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getCaseHistory } from "@/features/doctor/history/api/history.api";
import type { HistoryQuery } from "@/features/doctor/history/types/history.types";
import { hasValidDates } from "@/features/doctor/history/utils/history-query.utils";

export const historyQueryKeys = {
  all: ["case-history"] as const,
  list: (query: HistoryQuery) => ["case-history", query] as const,
};

export const useCaseHistory = (query: HistoryQuery) =>
  useQuery({
    queryKey: historyQueryKeys.list(query),
    // A request for older filters is cancelled, so its answer never appears.
    queryFn: ({ signal }) => getCaseHistory(query, signal),
    enabled: hasValidDates(query),
    staleTime: 0,
    placeholderData: keepPreviousData,
  });
