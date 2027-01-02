import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { z } from "zod";
import type { AnalysisResult } from "@/features/results/types/result.types";

export const resultSchema = z.object({
  id: z.uuid(),
  analysisId: z.uuid(),
  caseId: z.uuid(),
  caseReference: z.string().min(1),
  prediction: z.enum(["CHD", "NON_CHD"]),
  predictionScore: z.number().min(0).max(1),
  selectedThreshold: z.number().min(0).max(1),
  evaluatedBranch: z.literal("fold2"),
  clinicalUse: z.literal("RESEARCH_ONLY_NOT_VALIDATED_FOR_DIAGNOSIS"),
  disclaimer: z.string().trim().min(1),
  model: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    preprocessingVersion: z.string().min(1),
    classMappingVersion: z.string().optional(),
    deployedAt: z.iso.datetime({ offset: true }).optional(),
    supportedClasses: z
      .array(z.enum(["CHD", "NON_CHD"]))
      .length(2)
      .refine((v) => new Set(v).size === 2),
    evaluationNote: z.string().optional(),
  }),
  analysis: z.object({
    requestedAt: z.iso.datetime({ offset: true }),
    completedAt: z.iso.datetime({ offset: true }),
    durationMs: z.number().int().nonnegative(),
    requestedBy: z.uuid(),
    inputSnapshotId: z.uuid(),
  }),

  reportAvailable: z.boolean(),
  // A result marked as a demonstration must never be shown as a patient result.
  isDemonstration: z.literal(false).optional(),
});

export const resultsApi = {
  /** Fails unless the server returns a complete result. Nothing is filled in here. */
  async getResult(
    analysisId: string,
    signal?: AbortSignal,
  ): Promise<AnalysisResult> {
    const response = await apiClient.get<unknown>(
      `/analyses/${z.uuid().parse(analysisId)}/result`,
      { signal },
    );
    const parsed = resultSchema.safeParse(response.data);
    if (
      response.status !== 200 ||
      !parsed.success ||
      parsed.data.analysisId !== analysisId ||
      (parsed.data.prediction === "CHD") !==
        parsed.data.predictionScore >= parsed.data.selectedThreshold
    )
      throw new ApiError(
        "invalid",
        "The stored research result could not be verified.",
      );
    return parsed.data;
  },
};
