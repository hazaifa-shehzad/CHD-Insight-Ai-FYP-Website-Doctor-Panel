export type FeedbackStatus = "consistent" | "inconsistent" | "needs_review";
export type ClinicalLabel = "non_chd" | "chd" | "uncertain";

export interface FeedbackRecord {
  id: string;
  caseId: string;
  analysisId: string;
  caseReference: string;
  predictionLabel: "CHD" | "Non-CHD";
  status: FeedbackStatus;
  clinicalLabel: ClinicalLabel | null;
  comments: string | null;
  submittedAt: string;
  updatedAt: string;
}

export interface FeedbackContext {
  caseId: string;
  /** The newest completed analysis, the only one that accepts feedback. */
  analysisId: string;
  caseReference: string;
  predictionLabel: "CHD" | "Non-CHD";
  analysisCompletedAt: string;
  modelVersion: string;
  existingFeedback: FeedbackRecord | null;
}

export interface SubmitFeedbackInput {
  caseId: string;
  /** The analysis that the doctor reviewed. */
  analysisId: string;
  /** The saved version that the doctor saw, or null when there was none. */
  expectedUpdatedAt: string | null;
  status: FeedbackStatus;
  /** Null clears a saved value. */
  clinicalLabel: ClinicalLabel | null;
  comments: string | null;
}
