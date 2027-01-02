import type { z } from "zod";
import type * as schemas from "../schemas/analysis.schema";

export type Analysis = z.infer<typeof schemas.analysisSchema>;
export type AnalysisStatus = Analysis["status"];
export type AnalysisReadiness = z.infer<
  typeof schemas.analysisReadinessSchema
> & { reviewVersion?: string };
export type AnalysisReadinessItem = AnalysisReadiness["items"][number] & {
  actionHref?: string;
};
export type ClinicalReviewSummary = AnalysisReadiness["clinical"];
export type ClinicalReviewField = ClinicalReviewSummary["fields"][number];
export type ImageReviewSummary = AnalysisReadiness["images"];
export type UltrasoundReviewImage = ImageReviewSummary["images"][number];
export type StartAnalysisInput = z.infer<
  typeof schemas.startAnalysisInputSchema
>;
export type RetryAnalysisInput = z.infer<
  typeof schemas.retryAnalysisInputSchema
>;
