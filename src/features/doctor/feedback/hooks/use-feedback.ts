"use client";

import { useQuery } from "@tanstack/react-query";
import { getFeedback } from "@/features/doctor/feedback/api/feedback.api";

export const feedbackQueryKeys = {
  all: ["doctor", "feedback"] as const,
  detail: (caseId: string) => [...feedbackQueryKeys.all, caseId] as const,
};

export const useFeedback = (caseId: string) =>
  useQuery({
    queryKey: feedbackQueryKeys.detail(caseId),
    queryFn: ({ signal }) => getFeedback(caseId, signal),
    staleTime: 0,
    retry: false,
    networkMode: "always",
  });
