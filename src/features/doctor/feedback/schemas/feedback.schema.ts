import { z } from "zod";
import { FEEDBACK_COMMENT_MAX_LENGTH } from "@/features/doctor/feedback/constants/feedback.constants";

export const feedbackSchema = z.object({
  status: z.enum(["consistent", "inconsistent", "needs_review"], {
    error: "Choose one of these.",
  }),
  clinicalLabel: z.enum(["non_chd", "chd", "uncertain"]).optional().or(z.literal("")),
  comments: z
    .string()
    .trim()
    .max(FEEDBACK_COMMENT_MAX_LENGTH, `Comments must be ${FEEDBACK_COMMENT_MAX_LENGTH} characters or fewer.`)
    .optional(),
});

export type FeedbackFormValues = z.infer<typeof feedbackSchema>;
