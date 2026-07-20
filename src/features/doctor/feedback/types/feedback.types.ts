export type FeedbackStatus = "consistent" | "inconsistent" | "needs_review";
export type ClinicalLabel = "non_chd" | "chd" | "uncertain";

export interface FeedbackRecord {
  id: string;
  caseId: string;
  caseReference: string;
  predictionLabel: "CHD" | "Non-CHD";
  predictedChdType: string | null;
  confidence: number;
  status: FeedbackStatus;
  clinicalLabel: ClinicalLabel | null;
  comments: string | null;
  submittedAt: string;
  updatedAt: string;
}

export interface FeedbackContext {
  caseId: string;
  caseReference: string;
  predictionLabel: "CHD" | "Non-CHD";
  predictedChdType: string | null;
  confidence: number;
  analysisCompletedAt: string;
  modelVersion: string;
  existingFeedback: FeedbackRecord | null;
}

export interface SubmitFeedbackInput {
  caseId: string;
  status: FeedbackStatus;
  clinicalLabel?: ClinicalLabel;
  comments?: string;
}
