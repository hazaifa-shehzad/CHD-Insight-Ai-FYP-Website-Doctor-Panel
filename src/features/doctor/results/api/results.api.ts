import axios from "axios";
import { z } from "zod";
import type { AnalysisResult } from "@/features/results/types/result.types";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 30_000,
  headers: {
    Accept: "application/json",
  },
});

const resultSchema = z.object({
  id: z.string().min(1),
  analysisId: z.string().min(1),
  caseId: z.string().min(1),
  caseReference: z.string().min(1),
  prediction: z.enum(["CHD", "NON_CHD"]),
  confidence: z.number().min(0).max(1).optional(),
  model: z.object({
    name: z.string().min(1),
    version: z.string().min(1),
    preprocessingVersion: z.string().min(1),
    classMappingVersion: z.string().optional(),
    deployedAt: z.string().datetime().optional(),
    supportedClasses: z.array(z.string()),
    evaluationNote: z.string().optional(),
  }),
  analysis: z.object({
    requestedAt: z.string().datetime(),
    completedAt: z.string().datetime(),
    durationMs: z.number().int().nonnegative(),
    requestedBy: z.string().min(1),
    inputSnapshotId: z.string().min(1),
  }),
  explanationSummary: z.string().optional(),
  reportAvailable: z.boolean(),
  // A result marked as a demonstration must never be shown as a patient result.
  isDemonstration: z.literal(false).optional(),
});

function unwrapApiData(payload: unknown): unknown {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: unknown }).data;
  }

  return payload;
}

export const resultsApi = {
  /** Fails unless the server returns a complete result. Nothing is filled in here. */
  async getResult(analysisId: string): Promise<AnalysisResult> {
    const response = await apiClient.get<unknown>(
      `/analyses/${encodeURIComponent(analysisId)}/result`,
    );
    return resultSchema.parse(unwrapApiData(response.data));
  },
};
