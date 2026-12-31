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
  RetryAnalysisInput,
  StartAnalysisInput,
} from "@/features/analyses/types/analysis.types";
import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 30_000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

function unwrapApiData(payload: unknown): unknown {
  if (typeof payload === "object" && payload !== null && "data" in payload) {
    return (payload as { data: unknown }).data;
  }

  return payload;
}

const analysisPath = (analysisId: string) =>
  `/analyses/${encodeURIComponent(analysisId)}`;

export const analysesApi = {
  async listByCase(caseId: string): Promise<Analysis[]> {
    const response = await apiClient.get<unknown>(
      `/cases/${encodeURIComponent(caseId)}/analyses`,
    );
    return analysisSchema.array().parse(unwrapApiData(response.data));
  },

  async getAnalysis(analysisId: string): Promise<Analysis> {
    const response = await apiClient.get<unknown>(analysisPath(analysisId));
    return analysisSchema.parse(unwrapApiData(response.data));
  },

  async getReadiness(caseId: string): Promise<AnalysisReadiness> {
    const response = await apiClient.get<unknown>(
      `/cases/${encodeURIComponent(caseId)}/analysis-readiness`,
    );
    return analysisReadinessSchema.parse(unwrapApiData(response.data));
  },

  /** Readiness, the case status and the analysis itself all come from the server. */
  async startAnalysis(input: StartAnalysisInput): Promise<Analysis> {
    const validatedInput = startAnalysisInputSchema.parse(input);
    const { caseId } = validatedInput;
    const readiness = await this.getReadiness(caseId);
    if (!readiness.ready) {
      throw new Error(
        readiness.blockers.join(" ") || "The case is not ready for analysis.",
      );
    }

    const { status } = await casesApi.getCase(caseId);
    if (status === "draft" || status === "failed") {
      await casesApi.setWorkflowStatus(caseId, "ready_for_analysis");
    } else if (status !== "ready_for_analysis") {
      throw new Error(
        "The case must be ready for analysis before processing can start.",
      );
    }

    const response = await apiClient.post<unknown>("/analyses", validatedInput);
    return analysisSchema.parse(unwrapApiData(response.data));
  },

  async getStatus(analysisId: string): Promise<Analysis> {
    const response = await apiClient.get<unknown>(
      `${analysisPath(analysisId)}/status`,
    );
    return analysisSchema.parse(unwrapApiData(response.data));
  },

  async retryAnalysis(input: RetryAnalysisInput): Promise<Analysis> {
    const validatedInput = retryAnalysisInputSchema.parse(input);
    const existingAnalysis = await this.getAnalysis(validatedInput.analysisId);
    const clinicalCase = await casesApi.getCase(existingAnalysis.caseId);
    assertCaseWriteAllowed(clinicalCase, "retry_analysis");

    const response = await apiClient.post<unknown>(
      `${analysisPath(validatedInput.analysisId)}/retry`,
      { reason: validatedInput.reason },
    );
    return analysisSchema.parse(unwrapApiData(response.data));
  },
};
