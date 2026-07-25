import axios from "axios";
import {
  analysisReadinessSchema,
  analysisSchema,
  retryAnalysisInputSchema,
  startAnalysisInputSchema,
} from "@/features/analyses/schemas/analysis.schema";
import type {
  Analysis,
  AnalysisReadiness,
  AnalysisStatus,
  RetryAnalysisInput,
  StartAnalysisInput,
} from "@/features/analyses/types/analysis.types";
import { calculateAnalysisProgress } from "@/features/analyses/utils/calculate-analysis-progress";
import { getAnalysisStatusMeta } from "@/features/analyses/utils/analysis-status.utils";
import { clinicalDataApi } from "@/features/doctor/clinical-data/api/clinical-data.api";
import { ultrasoundImagesApi } from "@/features/doctor/ultrasound-images/api/ultrasound-images.api";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 30_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

const mockMode =
  !process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
const mockFallbackEnabled =
  process.env.NEXT_PUBLIC_ENABLE_MOCK_FALLBACK !== "false";

const mockAnalyses = new Map<string, Analysis>();

const MOCK_STAGE_TIMELINE: ReadonlyArray<{
  untilMs: number;
  status: AnalysisStatus;
}> = [
  { untilMs: 1_200, status: "QUEUED" },
  { untilMs: 2_800, status: "VALIDATING" },
  { untilMs: 4_800, status: "PREPROCESSING" },
  { untilMs: 7_200, status: "IMAGE_ANALYSIS" },
  { untilMs: 9_400, status: "CLINICAL_ANALYSIS" },
  { untilMs: 11_300, status: "FUSION" },
  { untilMs: 13_000, status: "EXPLAINABILITY" },
  { untilMs: Number.POSITIVE_INFINITY, status: "COMPLETED" },
];

function isNetworkUnavailable(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response;
}

function unwrapApiData(payload: unknown): unknown {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: unknown }).data;
  }

  return payload;
}

async function createMockReadiness(caseId: string): Promise<AnalysisReadiness> {
  const now = new Date().toISOString();
  const caseReference = `CHD-${caseId.slice(-6).toUpperCase().padStart(6, "0")}`;
  const [clinicalResponse, imageResponse] = await Promise.all([
    clinicalDataApi.get(caseId),
    ultrasoundImagesApi.list(caseId),
  ]);
  const clinical = clinicalResponse.data;
  const images = imageResponse.data;
  const clinicalComplete = clinical?.status === "complete";
  const imagesComplete = images.length > 0;
  const blockers = [
    ...(clinicalComplete ? [] : ["Complete all required clinical data."]),
    ...(imagesComplete
      ? []
      : ["Upload at least one validated ultrasound image."]),
  ];
  const values = clinical?.values;

  return {
    caseId,
    caseReference,
    ready: blockers.length === 0,
    checkedAt: now,
    blockers,
    warnings: [
      "AI output is clinical decision support and must be reviewed by a qualified clinician.",
    ],
    items: [
      {
        id: "case-metadata",
        label: "Case information",
        description:
          "An anonymized case reference and required metadata are saved.",
        status: "COMPLETE",
      },
      {
        id: "clinical-data",
        label: "Clinical data",
        description: clinicalComplete
          ? "All model-required clinical fields are complete and valid."
          : "Required clinical fields are incomplete.",
        status: clinicalComplete ? "COMPLETE" : "INCOMPLETE",
        actionHref: `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data`,
        actionLabel: "Review clinical data",
      },
      {
        id: "ultrasound-images",
        label: "Ultrasound images",
        description: imagesComplete
          ? "Supported prenatal ultrasound images passed validation."
          : "At least one validated ultrasound image is required.",
        status: imagesComplete ? "COMPLETE" : "INCOMPLETE",
        actionHref: `/doctor/cases/${encodeURIComponent(caseId)}/uploads`,
        actionLabel: "Review images",
      },
      {
        id: "consent",
        label: "Analysis acknowledgement",
        description:
          "The clinical user must confirm the decision-support limitation.",
        status: "WARNING",
      },
    ],
    clinical: {
      completedFields: clinicalComplete
        ? 12
        : Math.round((clinical?.completionPercentage ?? 0) * 0.12),
      requiredFields: 12,
      lastUpdatedAt: clinical?.updatedAt ?? now,
      fields: values
        ? [
            {
              id: "gestational-age",
              label: "Gestational age",
              value: String(values.gestationalAgeWeeks ?? "Missing"),
              unit: "weeks",
              category: "Pregnancy",
            },
            {
              id: "maternal-age",
              label: "Maternal age",
              value: String(values.maternalAge ?? "Missing"),
              unit: "years",
              category: "Maternal",
            },
            {
              id: "fetal-heart-rate",
              label: "Fetal heart rate",
              value: String(values.fetalHeartRateBpm ?? "Missing"),
              unit: "bpm",
              category: "Fetal",
            },
          ]
        : [],
    },
    images: {
      acceptedImages: images.length,
      requiredImages: 1,
      lastUpdatedAt: images.at(-1)?.updatedAt ?? now,
      images: images.map((image) => ({
        id: image.id,
        filename: image.displayName,
        viewLabel: image.viewType.replaceAll("_", " "),
        fileSizeBytes: image.sizeBytes,
        width: image.width,
        height: image.height,
        previewUrl: image.url,
      })),
    },
  };
}

function createMockAnalysis(caseId: string): Analysis {
  const now = new Date().toISOString();
  const id = `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const status: AnalysisStatus = "QUEUED";
  const meta = getAnalysisStatusMeta(status);

  return {
    id,
    caseId,
    caseReference: `CHD-${caseId.slice(-6).toUpperCase().padStart(6, "0")}`,
    status,
    progress: calculateAnalysisProgress(status),
    currentStep: meta.label,
    message: meta.description,
    canRetry: false,
    createdAt: now,
    updatedAt: now,
    startedAt: now,
  };
}

function advanceMockAnalysis(analysis: Analysis): Analysis {
  if (["COMPLETED", "FAILED", "CANCELLED"].includes(analysis.status)) {
    return analysis;
  }

  const startedAt = analysis.startedAt ?? analysis.createdAt;
  const elapsedMs = Date.now() - new Date(startedAt).getTime();
  const stage =
    MOCK_STAGE_TIMELINE.find(({ untilMs }) => elapsedMs < untilMs) ??
    MOCK_STAGE_TIMELINE[MOCK_STAGE_TIMELINE.length - 1];
  const meta = getAnalysisStatusMeta(stage.status);
  const now = new Date().toISOString();
  const updated: Analysis = {
    ...analysis,
    status: stage.status,
    progress: calculateAnalysisProgress(stage.status),
    currentStep: meta.label,
    message: meta.description,
    canRetry: stage.status === "FAILED",
    updatedAt: now,
    completedAt: stage.status === "COMPLETED" ? now : undefined,
  };

  mockAnalyses.set(updated.id, updated);
  return updated;
}

async function withMockFallback<T>(
  request: () => Promise<T>,
  fallback: () => T | Promise<T>,
): Promise<T> {
  if (mockMode) {
    return fallback();
  }

  try {
    return await request();
  } catch (error) {
    if (!mockFallbackEnabled || !isNetworkUnavailable(error)) {
      throw error;
    }

    return fallback();
  }
}

export const analysesApi = {
  async getAnalysis(analysisId: string): Promise<Analysis> {
    return withMockFallback(
      async () => {
        const response = await apiClient.get<unknown>(
          `/analyses/${analysisId}`,
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      () => {
        const analysis = mockAnalyses.get(analysisId);
        if (!analysis) {
          throw new Error("Analysis record was not found.");
        }
        return advanceMockAnalysis(analysis);
      },
    );
  },

  async getReadiness(caseId: string): Promise<AnalysisReadiness> {
    return withMockFallback(
      async () => {
        const response = await apiClient.get<unknown>(
          `/cases/${caseId}/analysis-readiness`,
        );
        return analysisReadinessSchema.parse(unwrapApiData(response.data));
      },
      () => createMockReadiness(caseId),
    );
  },

  async startAnalysis(input: StartAnalysisInput): Promise<Analysis> {
    const validatedInput = startAnalysisInputSchema.parse(input);

    return withMockFallback(
      async () => {
        const response = await apiClient.post<unknown>(
          "/analyses",
          validatedInput,
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      () => {
        const active = [...mockAnalyses.values()].find(
          (analysis) =>
            analysis.caseId === validatedInput.caseId &&
            !["COMPLETED", "FAILED", "CANCELLED"].includes(analysis.status),
        );
        if (active) return active;
        const analysis = createMockAnalysis(validatedInput.caseId);
        mockAnalyses.set(analysis.id, analysis);
        return analysis;
      },
    );
  },

  async getStatus(analysisId: string): Promise<Analysis> {
    return withMockFallback(
      async () => {
        const response = await apiClient.get<unknown>(
          `/analyses/${analysisId}/status`,
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      () => {
        const analysis = mockAnalyses.get(analysisId);
        if (!analysis) {
          const now = new Date().toISOString();
          const completed: Analysis = {
            id: analysisId,
            caseId: "case-demo",
            caseReference: "CHD-DEMO01",
            status: "COMPLETED",
            progress: 100,
            currentStep: "Completed",
            message: "The analysis result is ready for clinical review.",
            canRetry: false,
            createdAt: now,
            updatedAt: now,
            startedAt: now,
            completedAt: now,
          };
          mockAnalyses.set(analysisId, completed);
          return completed;
        }
        return advanceMockAnalysis(analysis);
      },
    );
  },

  async retryAnalysis(input: RetryAnalysisInput): Promise<Analysis> {
    const validatedInput = retryAnalysisInputSchema.parse(input);

    return withMockFallback(
      async () => {
        const response = await apiClient.post<unknown>(
          `/analyses/${validatedInput.analysisId}/retry`,
          { reason: validatedInput.reason },
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      () => {
        const existing = mockAnalyses.get(validatedInput.analysisId);
        const retried = createMockAnalysis(existing?.caseId ?? "case-demo");
        const analysis: Analysis = {
          ...retried,
          id: validatedInput.analysisId,
          caseReference: existing?.caseReference ?? retried.caseReference,
        };
        mockAnalyses.set(analysis.id, analysis);
        return analysis;
      },
    );
  },
};
