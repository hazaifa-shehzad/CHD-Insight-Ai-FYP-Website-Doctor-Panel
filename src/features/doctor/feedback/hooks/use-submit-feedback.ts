"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { submitFeedback } from "@/features/doctor/feedback/api/feedback.api";
import { feedbackQueryKeys } from "@/features/doctor/feedback/hooks/use-feedback";
import type { FeedbackContext } from "@/features/doctor/feedback/types/feedback.types";

export const useSubmitFeedback = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitFeedback,
    onSuccess: async (feedback) => {
      queryClient.setQueryData<FeedbackContext>(
        feedbackQueryKeys.detail(feedback.caseId),
        (current) => (current ? { ...current, existingFeedback: feedback } : current),
      );
      await queryClient.invalidateQueries({ queryKey: feedbackQueryKeys.detail(feedback.caseId) });
      toast.success("Clinical feedback saved successfully.");
    },
    onError: () => toast.error("Feedback could not be saved. Please try again."),
  });
};
