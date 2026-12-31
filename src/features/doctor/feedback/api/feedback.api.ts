import axios from "axios";
import { z } from "zod";

import type { FeedbackContext, FeedbackRecord, SubmitFeedbackInput } from "@/features/doctor/feedback/types/feedback.types";
import { checkResponse } from "@/lib/api-response";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

const feedbackPath = (caseId: string) =>
  `${API_BASE_URL}/doctor/cases/${encodeURIComponent(caseId)}/feedback`;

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
  const response = await axios.get<unknown>(feedbackPath(caseId), {
    withCredentials: true,
  });
  return checkResponse<FeedbackContext>(
    response.data,
    contextSchema,
    "The server did not return a finished analysis to review.",
  );
};

export const submitFeedback = async (input: SubmitFeedbackInput): Promise<FeedbackRecord> => {
  const response = await axios.put<unknown>(feedbackPath(input.caseId), input, {
    withCredentials: true,
  });
  return checkResponse<FeedbackRecord>(
    response.data,
    recordSchema,
    "The server did not confirm that the feedback was saved.",
  );
};
