import axios from "axios";
import type { FeedbackContext, FeedbackRecord, SubmitFeedbackInput } from "@/features/doctor/feedback/types/feedback.types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== "false";
const MOCK_DELAY_MS = 450;
const mockFeedbackByCase = new Map<string, FeedbackRecord>();

const wait = (duration: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, duration));

const createMockContext = (caseId: string): FeedbackContext => ({
  caseId,
  caseReference: `CHD-${caseId.slice(-6).toUpperCase().padStart(6, "0")}`,
  predictionLabel: "CHD",
  predictedChdType: "Ventricular Septal Defect",
  confidence: 0.874,
  analysisCompletedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  modelVersion: "Fusion-v1.0.0",
  existingFeedback: mockFeedbackByCase.get(caseId) ?? null,
});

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
    const context = createMockContext(input.caseId);
    const previous = mockFeedbackByCase.get(input.caseId);
    const record: FeedbackRecord = {
      id: previous?.id ?? `feedback-${input.caseId}`,
      caseId: input.caseId,
      caseReference: context.caseReference,
      predictionLabel: context.predictionLabel,
      predictedChdType: context.predictedChdType,
      confidence: context.confidence,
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
