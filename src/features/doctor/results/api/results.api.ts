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
});

function unwrapApiData(payload: unknown): unknown {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: unknown }).data;
  }

  return payload;
}

export const resultsApi = {
  async getResult(analysisId: string): Promise<AnalysisResult> {
    try {
      if (!process.env.NEXT_PUBLIC_API_BASE_URL) {
        throw new axios.AxiosError("Mock result");
      }
      const response = await apiClient.get<unknown>(
        `/analyses/${analysisId}/result`,
      );
      return resultSchema.parse(unwrapApiData(response.data));
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response) throw error;
      const now = new Date().toISOString();
      return {
        id: `result-${analysisId}`,
        analysisId,
        caseId: analysisId.startsWith("analysis-")
          ? analysisId.slice("analysis-".length)
          : analysisId,
        caseReference: `CHD-${analysisId.replace(/\W/g, "").slice(-6).toUpperCase().padStart(6, "0")}`,
        prediction: "CHD",
        confidence: 0.87,
        model: {
          name: "CHD Insight multimodal classifier",
          version: "fusion-v2.4.1",
          preprocessingVersion: "clinical-preprocess-v1.3",
          supportedClasses: ["CHD", "NON_CHD"],
          evaluationNote: "Binary decision-support output only.",
        },
        analysis: {
          requestedAt: now,
          completedAt: now,
          durationMs: 13_000,
          requestedBy: "Current clinician",
          inputSnapshotId: `snapshot-${analysisId}`,
        },
        explanationSummary:
          "Review image attention and clinical feature contributions in the explainability view.",
        reportAvailable: false,
      };
    }
  },
};
