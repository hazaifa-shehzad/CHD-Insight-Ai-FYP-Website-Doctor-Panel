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

const componentScoreSchema = z.object({
  key: z.enum(["IMAGE", "CLINICAL", "FUSION"]),
  label: z.string().min(1),
  score: z.number().min(0).max(1),
  description: z.string().min(1),
});

const resultSchema = z.object({
  id: z.string().min(1),
  analysisId: z.string().min(1),
  caseId: z.string().min(1),
  caseReference: z.string().min(1),
  prediction: z.enum(["CHD", "NON_CHD"]),
  confidence: z.number().min(0).max(1),
  riskLevel: z.enum(["LOW", "MODERATE", "HIGH"]),
  chdClass: z
    .object({
      code: z.string().min(1),
      name: z.string().min(1),
      description: z.string().optional(),
    })
    .optional(),
  componentScores: z.array(componentScoreSchema),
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

const mockMode = process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
const mockFallbackEnabled =
  process.env.NEXT_PUBLIC_ENABLE_MOCK_FALLBACK !== "false";

function isNetworkUnavailable(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

function unwrapApiData(payload: unknown): unknown {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "data" in payload
  ) {
    return (payload as { data: unknown }).data;
  }

  return payload;
}

function createMockResult(analysisId: string): AnalysisResult {
  const completedAt = new Date();
  const requestedAt = new Date(completedAt.getTime() - 13_400);

  return {
    id: `result-${analysisId}`,
    analysisId,
    caseId: "case-demo",
    caseReference: "CHD-DEMO01",
    prediction: "CHD",
    confidence: 0.873,
    riskLevel: "HIGH",
    chdClass: {
      code: "ACTIVE_MODEL_CLASS_1",
      name: "CHD class returned by the active model",
      description:
        "The displayed class label is supplied by the deployed model class mapping and should be reviewed with the complete case.",
    },
    componentScores: [
      {
        key: "IMAGE",
        label: "Ultrasound model",
        score: 0.84,
        description: "Pattern confidence from the prenatal ultrasound branch.",
      },
      {
        key: "CLINICAL",
        label: "Clinical model",
        score: 0.79,
        description: "Pattern confidence from the structured clinical branch.",
      },
      {
        key: "FUSION",
        label: "Multimodal fusion",
        score: 0.873,
        description: "Final confidence after combining image and clinical evidence.",
      },
    ],
    model: {
      name: "CHD Insight Multimodal Model",
      version: "research-v1.0.0",
      preprocessingVersion: "cardium-preprocess-v1",
      classMappingVersion: "class-map-v1",
      deployedAt: requestedAt.toISOString(),
      supportedClasses: ["CHD", "Non-CHD", "Configured CHD subclasses"],
      evaluationNote:
        "Research model metadata should be replaced by the approved evaluation record during backend integration.",
    },
    analysis: {
      requestedAt: requestedAt.toISOString(),
      completedAt: completedAt.toISOString(),
      durationMs: 13_400,
      requestedBy: "Authorized clinical user",
      inputSnapshotId: `snapshot-${analysisId}`,
    },
    explanationSummary:
      "The result reflects combined image and clinical model evidence. Attention or feature contribution outputs indicate model relevance, not clinical causality.",
    reportAvailable: false,
  };
}

export const resultsApi = {
  async getResult(analysisId: string): Promise<AnalysisResult> {
    if (mockMode) {
      return createMockResult(analysisId);
    }

    try {
      const response = await apiClient.get<unknown>(
        `/analyses/${analysisId}/result`,
      );
      return resultSchema.parse(unwrapApiData(response.data));
    } catch (error) {
      if (!mockFallbackEnabled || !isNetworkUnavailable(error)) {
        throw error;
      }

      return createMockResult(analysisId);
    }
  },

  async downloadReport(analysisId: string): Promise<Blob> {
    const response = await apiClient.get<Blob>(
      `/analyses/${analysisId}/report`,
      { responseType: "blob" },
    );
    return response.data;
  },
};
