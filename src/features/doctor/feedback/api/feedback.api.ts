import { apiClient } from "@/lib/api-client";
import { z } from "zod";

import type { FeedbackContext, FeedbackRecord, SubmitFeedbackInput } from "@/features/doctor/feedback/types/feedback.types";
import { checkResponse } from "@/lib/api-response";

const feedbackPath = (caseId: string) =>
  `/doctor/cases/${encodeURIComponent(caseId)}/feedback`;

const recordSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  predictionLabel: z.enum(["CHD", "Non-CHD"]),
  status: z.enum(["consistent", "inconsistent", "needs_review"]),
});

const contextSchema = z.object({
  caseId: z.string().min(1),
  caseReference: z.string().min(1),
  predictionLabel: z.enum(["CHD", "Non-CHD"]),
  existingFeedback: recordSchema.nullable(),
});

export const getFeedback = async (caseId: string): Promise<FeedbackContext> => {
  const response = await apiClient.get<unknown>(feedbackPath(caseId));
  return checkResponse<FeedbackContext>(
    response.data,
    contextSchema,
    "The server did not return a finished analysis to review.",
  );
};

export const submitFeedback = async (input: SubmitFeedbackInput): Promise<FeedbackRecord> => {
  const response = await apiClient.put<unknown>(feedbackPath(input.caseId), input);
  return checkResponse<FeedbackRecord>(
    response.data,
    recordSchema,
    "The server did not confirm that the feedback was saved.",
  );
};
