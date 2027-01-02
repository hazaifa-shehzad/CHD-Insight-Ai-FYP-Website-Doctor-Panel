import type { ClinicalLabel, FeedbackStatus } from "@/features/doctor/feedback/types/feedback.types";

export interface FeedbackStatusOption {
  value: FeedbackStatus;
  label: string;
  description: string;
}

export interface ClinicalLabelOption {
  value: ClinicalLabel;
  label: string;
}

export const FEEDBACK_STATUS_OPTIONS: readonly FeedbackStatusOption[] = [
  {
    value: "consistent",
    label: "Consistent with clinical review",
    description: "The AI result appears aligned with the available clinical evidence.",
  },
  {
    value: "inconsistent",
    label: "Inconsistent with clinical review",
    description: "The AI result does not appear aligned with the clinical assessment.",
  },
  {
    value: "needs_review",
    label: "Requires further review",
    description: "The available information is not sufficient for a confident review.",
  },
] as const;

export const CLINICAL_LABEL_OPTIONS: readonly ClinicalLabelOption[] = [
  { value: "non_chd", label: "Non-CHD" },
  { value: "chd", label: "CHD" },
  { value: "uncertain", label: "Uncertain / pending review" },
] as const;

export const FEEDBACK_COMMENT_MAX_LENGTH = 5000;
