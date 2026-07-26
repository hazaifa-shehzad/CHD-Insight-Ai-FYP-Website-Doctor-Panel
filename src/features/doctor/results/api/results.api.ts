import axios from "axios";
import { z } from "zod";
import type { AnalysisResult } from "@/features/results/types/result.types";
import { analysesApi } from "@/features/analyses/api/analyses.api";
import { casesApi } from "@/features/cases/api/cases.api";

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
      const analysis = await analysesApi.getAnalysis(analysisId);
      if (analysis.status !== "COMPLETED") {
        throw new Error(
          "A finalized result is only available for a completed analysis.",
        );
      }
      const caseId = analysis.caseId;
      const caseReference = (await casesApi.getCase(caseId)).caseReference;
      return {
        id: `result-${analysisId}`,
        analysisId,
        caseId,
        caseReference,
        prediction: analysis.demonstrationResult ?? "CHD",
        model: {
          name: "CHD Insight multimodal classifier",
          version: "demonstration-model",
          preprocessingVersion:
            analysis.inputSnapshot?.clinicalPreprocessingVersion ??
            "demonstration-clinical-preprocessing",
          supportedClasses: ["CHD", "NON_CHD"],
          evaluationNote: "Binary decision-support output only.",
        },
        analysis: {
          requestedAt: analysis.startedAt ?? analysis.createdAt,
          completedAt: analysis.completedAt ?? now,
          durationMs:
            new Date(analysis.completedAt ?? now).getTime() -
            new Date(analysis.startedAt ?? analysis.createdAt).getTime(),
          requestedBy: "Authenticated doctor",
          inputSnapshotId:
            analysis.inputSnapshot?.id ?? `snapshot-${analysisId}`,
        },
        explanationSummary:
          "Review image attention and clinical feature contributions in the explainability view.",
        reportAvailable: false,
        isDemonstration: true,
      };
    }
  },
};
