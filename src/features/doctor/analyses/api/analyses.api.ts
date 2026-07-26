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
import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import { clinicalDataApi } from "@/features/doctor/clinical-data/api/clinical-data.api";
import { ultrasoundImagesApi } from "@/features/doctor/ultrasound-images/api/ultrasound-images.api";
import { CLINICAL_FIELD_SCHEMA } from "@/features/doctor/clinical-data/constants/clinical-fields.constants";
import { REQUIRED_CLINICAL_FIELDS } from "@/features/doctor/clinical-data/constants/clinical-sections.constants";
import { getMissingRequiredFieldLabels } from "@/features/doctor/clinical-data/utils/calculate-form-progress";
import { UPLOAD_REQUIREMENTS } from "@/features/doctor/ultrasound-images/constants/upload.constants";
import { isImageEligibleForAnalysis } from "@/features/doctor/ultrasound-images/utils/is-image-eligible-for-analysis";
import { formatClinicalValue } from "@/features/doctor/clinical-data/utils/clinical-display.utils";
import { getPregnancyHistoryInconsistency } from "@/features/doctor/clinical-data/utils/pregnancy-history-validation";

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
  const [clinicalCase, clinicalResponse, imageResponse] = await Promise.all([
    casesApi.getCase(caseId), clinicalDataApi.get(caseId), ultrasoundImagesApi.list(caseId),
  ]);
  const clinical = clinicalResponse.data;
  const values = clinical?.values;
  const missingClinical = getMissingRequiredFieldLabels(values);
  const acceptedImages = imageResponse.data.filter(isImageEligibleForAnalysis);
  const pregnancyIssue = getPregnancyHistoryInconsistency(values ?? {});
  const clinicalComplete = clinical?.status === "complete" && missingClinical.length === 0 && !pregnancyIssue;
  const imagesComplete = acceptedImages.length >= UPLOAD_REQUIREMENTS.minimumImages;
  const blockers = [
    ...(missingClinical.length ? missingClinical.map((label) => `Missing required clinical field: ${label}.`) : []),
    ...(pregnancyIssue ? [pregnancyIssue] : []),
    ...(imageResponse.data.length === 0 ? ["No supported ultrasound image has been uploaded."] : []),
    ...imageResponse.data.flatMap((image) => [
      ...(image.cardiacView === "UNKNOWN_OR_UNSUPPORTED" ? [`${image.safeDisplayName}: unsupported cardiac view.`] : []),
      ...(image.technicalValidationStatus !== "PASSED" ? [`${image.safeDisplayName}: technical validation has not passed.`] : []),
      ...(image.clinicalValidationStatus === "CONFIRMATION_REQUIRED" ? [`${image.safeDisplayName}: clinical confirmation is required.`] : []),
      ...(!image.deIdentificationConfirmed ? [`${image.safeDisplayName}: de-identification is not confirmed.`] : []),
      ...(!image.qualityConfirmed ? [`${image.safeDisplayName}: image quality is not confirmed.`] : []),
    ]),
    ...(imagesComplete ? [] : [`At least ${UPLOAD_REQUIREMENTS.minimumImages} supported, clinician-confirmed image is required.`]),
  ];
  if (blockers.length === 0 && clinicalCase.status === "draft") await casesApi.setWorkflowStatus(caseId, "ready_for_analysis");
  return {
    caseId, caseReference: clinicalCase.caseReference, ready: blockers.length === 0, checkedAt: now,
    blockers,
    warnings: ["AI output is clinical decision support and must be reviewed by a qualified clinician."],
    items: [
      { id: "case-metadata", label: "Case information", description: "An anonymized case reference and required metadata are saved.", status: "COMPLETE" },
      { id: "clinical-data", label: "Clinical data", description: clinicalComplete ? "All model-required clinical fields are complete and valid." : "Required clinical fields are incomplete.", status: clinicalComplete ? "COMPLETE" : "INCOMPLETE", actionHref: `/doctor/cases/${encodeURIComponent(caseId)}/clinical-data`, actionLabel: "Review clinical data" },
      { id: "ultrasound-images", label: "Ultrasound images", description: imagesComplete ? "Images are technically valid and clinically confirmed." : "A supported, clinically confirmed image is required.", status: imagesComplete ? "COMPLETE" : "INCOMPLETE", actionHref: `/doctor/cases/${encodeURIComponent(caseId)}/uploads`, actionLabel: "Review images" },
      { id: "consent", label: "Analysis acknowledgement", description: "Confirm eligibility and the decision-support limitation before starting.", status: "WARNING" },
    ],
    clinical: {
      completedFields: REQUIRED_CLINICAL_FIELDS.length - missingClinical.length,
      requiredFields: REQUIRED_CLINICAL_FIELDS.length,
      lastUpdatedAt: clinical?.updatedAt ?? now,
      fields: values ? CLINICAL_FIELD_SCHEMA.map((field) => ({ id: field.key, label: field.label, value: formatClinicalValue(values[field.key], Boolean(field.requiredForAnalysis)), unit: field.unit, category: field.section })) : [],
    },
    images: {
      acceptedImages: acceptedImages.length, requiredImages: UPLOAD_REQUIREMENTS.minimumImages,
      lastUpdatedAt: imageResponse.data.at(-1)?.updatedAt ?? now,
      images: imageResponse.data.map((image) => ({ id: image.id, filename: image.safeDisplayName, viewLabel: formatClinicalValue(image.cardiacView), fileSizeBytes: image.fileSize, width: image.width, height: image.height, previewUrl: image.url, cardiacView: image.cardiacView, technicalValidationStatus: image.technicalValidationStatus, clinicalValidationStatus: image.clinicalValidationStatus, deIdentificationConfirmed: image.deIdentificationConfirmed, qualityConfirmed: image.qualityConfirmed })),
    },
    eligibility: { singletonPregnancyConfirmed: null, prenatalFetalCardiacExamConfirmed: null },
  };
}

async function createMockAnalysis(caseId: string): Promise<Analysis> {
  const now = new Date().toISOString();
  const priorCount = [...mockAnalyses.values()].filter((analysis) => analysis.caseId === caseId).length;
  const id = `analysis-${caseId}-v${priorCount + 1}`;
  const status: AnalysisStatus = "QUEUED";
  const meta = getAnalysisStatusMeta(status);
  const [clinicalCase, clinicalResponse, imageResponse] = await Promise.all([
    casesApi.getCase(caseId),
    clinicalDataApi.get(caseId),
    ultrasoundImagesApi.list(caseId),
  ]);

  return {
    id,
    caseId,
    caseReference: clinicalCase.caseReference,
    status,
    progress: calculateAnalysisProgress(status),
    currentStep: meta.label,
    message: meta.description,
    canRetry: false,
    createdAt: now,
    updatedAt: now,
    startedAt: now,
    version: 1,
    inputSnapshot: {
      id: `snapshot-${id}`,
      capturedAt: now,
      clinicalValues: { ...(clinicalResponse.data?.values ?? {}) },
      ultrasoundImageIds: imageResponse.data
        .filter(isImageEligibleForAnalysis)
        .map((image) => image.id),
      clinicalPreprocessingVersion: "demonstration-clinical-preprocessing",
      imagePreprocessingVersion: "demonstration-image-preprocessing",
    },
    demonstrationResult: "CHD",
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

async function getMockAnalysesForCase(caseId: string): Promise<Analysis[]> {
  const existing = [...mockAnalyses.values()].filter(
    (analysis) => analysis.caseId === caseId,
  );
  if (existing.length > 0) return existing.map(advanceMockAnalysis);

  const clinicalCase = await casesApi.getCase(caseId);
  const wasCompleted =
    clinicalCase.status === "completed" ||
    clinicalCase.archivedFromStatus === "completed";
  if (!wasCompleted) return [];

  const historical: Analysis = {
    id: `analysis-${caseId}-latest`,
    caseId,
    caseReference: clinicalCase.caseReference,
    status: "COMPLETED",
    progress: 100,
    currentStep: "Completed",
    message:
      "A completed demonstration analysis is available for this historical case.",
    canRetry: false,
    createdAt: clinicalCase.createdAt,
    updatedAt: clinicalCase.updatedAt,
    startedAt: clinicalCase.createdAt,
    completedAt: clinicalCase.updatedAt,
    version: 1,
    inputSnapshot: {
      id: `snapshot-analysis-${caseId}-latest`,
      capturedAt: clinicalCase.createdAt,
      clinicalValues: {},
      ultrasoundImageIds: [],
      clinicalPreprocessingVersion: "demonstration-clinical-preprocessing",
    },
    demonstrationResult: "CHD",
  };
  mockAnalyses.set(historical.id, historical);
  return [historical];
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
  async listByCase(caseId: string): Promise<Analysis[]> {
    return withMockFallback(
      async () => {
        const response = await apiClient.get<unknown>(
          `/cases/${encodeURIComponent(caseId)}/analyses`,
        );
        const data = unwrapApiData(response.data);
        return Array.isArray(data)
          ? data.map((item) => analysisSchema.parse(item))
          : [];
      },
      () => getMockAnalysesForCase(caseId),
    );
  },

  async getAnalysis(analysisId: string): Promise<Analysis> {
    return withMockFallback(
      async () => {
        const response = await apiClient.get<unknown>(
          `/analyses/${analysisId}`,
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      async () => {
        const analysis = mockAnalyses.get(analysisId);
        if (!analysis) {
          throw new Error("Analysis record was not found.");
        }
        const advanced = advanceMockAnalysis(analysis);
        if (advanced.status === "COMPLETED") {
          await casesApi.setWorkflowStatus(advanced.caseId, "completed");
        } else if (advanced.status === "FAILED") {
          await casesApi.setWorkflowStatus(advanced.caseId, "failed");
        }
        return advanced;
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
    const clinicalCase = await casesApi.getCase(validatedInput.caseId);
    if (clinicalCase.status !== "ready_for_analysis") {
      throw new Error(
        "The case must be ready for analysis before processing can start.",
      );
    }
    const readiness = await createMockReadiness(validatedInput.caseId);
    if (!readiness.ready) throw new Error(readiness.blockers.join(" "));

    return withMockFallback(
      async () => {
        const response = await apiClient.post<unknown>(
          "/analyses",
          validatedInput,
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      async () => {
        const active = [...mockAnalyses.values()].find(
          (analysis) =>
            analysis.caseId === validatedInput.caseId &&
            !["COMPLETED", "FAILED", "CANCELLED"].includes(analysis.status),
        );
        if (active) throw new Error("Another analysis is already active for this case.");
        const analysis = await createMockAnalysis(validatedInput.caseId);
        mockAnalyses.set(analysis.id, analysis);
        await casesApi.setWorkflowStatus(validatedInput.caseId, "processing");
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
      async () => {
        const analysis = mockAnalyses.get(analysisId);
        if (!analysis) throw new Error("Analysis record was not found.");
        const advanced = advanceMockAnalysis(analysis);
        if (advanced.status === "COMPLETED") {
          await casesApi.setWorkflowStatus(advanced.caseId, "completed");
        } else if (advanced.status === "FAILED") {
          await casesApi.setWorkflowStatus(advanced.caseId, "failed");
        }
        return advanced;
      },
    );
  },

  async retryAnalysis(input: RetryAnalysisInput): Promise<Analysis> {
    const validatedInput = retryAnalysisInputSchema.parse(input);
    const existingAnalysis = await this.getAnalysis(validatedInput.analysisId);
    const clinicalCase = await casesApi.getCase(existingAnalysis.caseId);
    assertCaseWriteAllowed(clinicalCase, "retry_analysis");

    return withMockFallback(
      async () => {
        const response = await apiClient.post<unknown>(
          `/analyses/${validatedInput.analysisId}/retry`,
          { reason: validatedInput.reason },
        );
        return analysisSchema.parse(unwrapApiData(response.data));
      },
      async () => {
        const existing = mockAnalyses.get(validatedInput.analysisId);
        if (!existing) {
          throw new Error("Analysis record was not found.");
        }
        const retried = await createMockAnalysis(existing.caseId);
        const analysis: Analysis = {
          ...retried,
          id: validatedInput.analysisId,
          caseReference: existing?.caseReference ?? retried.caseReference,
        };
        mockAnalyses.set(analysis.id, analysis);
        await casesApi.setWorkflowStatus(existing.caseId, "processing");
        return analysis;
      },
    );
  },
};
