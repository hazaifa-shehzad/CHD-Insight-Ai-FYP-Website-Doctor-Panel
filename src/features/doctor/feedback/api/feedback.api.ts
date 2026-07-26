import axios from "axios";
import type { FeedbackContext, FeedbackRecord, SubmitFeedbackInput } from "@/features/doctor/feedback/types/feedback.types";
import { casesApi } from "@/features/cases/api/cases.api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const MOCK_DELAY_MS = 450;
const mockFeedbackByCase = new Map<string, FeedbackRecord>();

const wait = (duration: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, duration));

const createMockContext = async (caseId: string): Promise<FeedbackContext> => {
  const clinicalCase = await casesApi.getCase(caseId);
  return {
    caseId,
    caseReference: clinicalCase.caseReference,
    predictionLabel: "CHD",
    analysisCompletedAt: clinicalCase.updatedAt,
    modelVersion: "Fusion-v1.0.0",
    existingFeedback: mockFeedbackByCase.get(caseId) ?? null,
  };
};

export const getFeedback = async (caseId: string): Promise<FeedbackContext> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    return createMockContext(caseId);
  }
  const response = await axios.get<FeedbackContext>(`${API_BASE_URL}/doctor/cases/${caseId}/feedback`, {
    withCredentials: true,
  });
  return response.data;
};

export const submitFeedback = async (input: SubmitFeedbackInput): Promise<FeedbackRecord> => {
  if (USE_MOCK_API) {
    await wait(MOCK_DELAY_MS);
    const now = new Date().toISOString();
    const context = await createMockContext(input.caseId);
    const previous = mockFeedbackByCase.get(input.caseId);
    const record: FeedbackRecord = {
      id: previous?.id ?? `feedback-${input.caseId}`,
      caseId: input.caseId,
      caseReference: context.caseReference,
      predictionLabel: context.predictionLabel,
      status: input.status,
      clinicalLabel: input.clinicalLabel ?? null,
      comments: input.comments ?? null,
      submittedAt: previous?.submittedAt ?? now,
      updatedAt: now,
    };
    mockFeedbackByCase.set(input.caseId, record);
    return record;
  }
  const response = await axios.put<FeedbackRecord>(
    `${API_BASE_URL}/doctor/cases/${input.caseId}/feedback`,
    input,
    { withCredentials: true },
  );
  return response.data;
};
