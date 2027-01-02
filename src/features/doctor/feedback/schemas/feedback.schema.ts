import { z } from "zod";
import { FEEDBACK_COMMENT_MAX_LENGTH } from "@/features/doctor/feedback/constants/feedback.constants";

// The server refuses these too. Line breaks and tabs are allowed.
const invalidCharacters =
  /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]|\p{Surrogate}/u;

export const feedbackSchema = z.object({
  status: z.enum(["consistent", "inconsistent", "needs_review"], {
    error: "Choose one of these.",
  }),
  clinicalLabel: z
    .enum(["non_chd", "chd", "uncertain"])
    .optional()
    .or(z.literal("")),
  comments: z
    .string()
    .trim()
    .max(
      FEEDBACK_COMMENT_MAX_LENGTH,
      `Comments must be ${FEEDBACK_COMMENT_MAX_LENGTH} characters or fewer.`,
    )
    .refine(
      (value) => !invalidCharacters.test(value),
      "Remove characters that cannot be displayed.",
    )
    .optional(),
});

export type FeedbackFormValues = z.infer<typeof feedbackSchema>;
