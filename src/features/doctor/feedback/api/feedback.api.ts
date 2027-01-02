import { z } from "zod";

import type {
  FeedbackContext,
  FeedbackRecord,
  SubmitFeedbackInput,
} from "@/features/doctor/feedback/types/feedback.types";
import { sameFeedback } from "@/features/doctor/feedback/utils/feedback.utils";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";

const feedbackPath = (caseId: string) =>
  `/doctor/cases/${z.uuid().parse(caseId)}/feedback`;

const moment = z.iso.datetime({ offset: true });
const recordSchema = z.object({
  id: z.uuid(),
  caseId: z.uuid(),
  analysisId: z.uuid(),
  caseReference: z.string().min(1),
  predictionLabel: z.enum(["CHD", "Non-CHD"]),
  status: z.enum(["consistent", "inconsistent", "needs_review"]),
  clinicalLabel: z.enum(["non_chd", "chd", "uncertain"]).nullable(),
  comments: z.string().nullable(),
  submittedAt: moment,
  updatedAt: moment,
});

const contextSchema = z
  .object({
    caseId: z.uuid(),
    analysisId: z.uuid(),
    caseReference: z.string().min(1),
    predictionLabel: z.enum(["CHD", "Non-CHD"]),
    analysisCompletedAt: moment,
    modelVersion: z.string().min(1),
    existingFeedback: recordSchema.nullable(),
  })
  // Saved feedback must describe the same analysis as the page around it.
  .refine(
    ({ existingFeedback: saved, ...context }) =>
      !saved ||
      (saved.caseId === context.caseId &&
        saved.analysisId === context.analysisId &&
        saved.predictionLabel === context.predictionLabel),
  );

/** The newest completed analysis of a case, with this doctor's feedback on it. */
export async function getFeedback(
  caseId: string,
  signal?: AbortSignal,
): Promise<FeedbackContext> {
  const response = await apiClient.get<unknown>(feedbackPath(caseId), {
    signal,
  });
  const parsed = contextSchema.safeParse(response.data);
  if (
    response.status !== 200 ||
    !parsed.success ||
    parsed.data.caseId !== caseId
  )
    throw new ApiError("invalid", "The saved feedback could not be verified.");
  return parsed.data;
}

/**
 * The input names the analysis and the saved version that the doctor saw. The
 * server refuses the save with 409 when either of them is no longer the newest.
 */
export async function submitFeedback(
  input: SubmitFeedbackInput,
  signal?: AbortSignal,
): Promise<FeedbackRecord> {
  const response = await apiClient.put<unknown>(
    feedbackPath(input.caseId),
    input,
    { signal },
  );
  const parsed = recordSchema.safeParse(response.data);
  if (
    response.status !== 200 ||
    !parsed.success ||
    parsed.data.caseId !== input.caseId ||
    !sameFeedback(parsed.data, input)
  )
    throw new ApiError(
      "invalid",
      "The server did not confirm that the feedback was saved.",
    );
  return parsed.data;
}
