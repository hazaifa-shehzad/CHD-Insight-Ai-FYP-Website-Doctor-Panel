import axios from "axios";
import { z } from "zod";

import type {
  ArchiveCaseInput,
  CaseListQuery,
  CaseListResponse,
  CaseStatus,
  ClinicalCase,
  CreateCaseInput,
  UpdateCaseInput,
} from "@/features/cases/types/case.types";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import { checkResponse } from "@/lib/api-response";

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
  },
});

const caseSchema = z.object({
  id: z.string().trim().min(1),
  caseReference: z.string().trim().min(1),
  status: z.enum([
    "draft",
    "ready_for_analysis",
    "processing",
    "completed",
    "failed",
    "archived",
  ]),
});

const caseListSchema = z.object({
  items: z.array(caseSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  totalPages: z.number(),
});

const readCase = (payload: unknown): ClinicalCase =>
  checkResponse<ClinicalCase>(
    payload,
    caseSchema,
    "The server did not return a valid case record.",
  );

const casePath = (caseId: string) => `/cases/${encodeURIComponent(caseId)}`;

export const casesApi = {
  async getCases(query: CaseListQuery): Promise<CaseListResponse> {
    const response = await apiClient.get<unknown>("/cases", { params: query });
    return checkResponse<CaseListResponse>(
      response.data,
      caseListSchema,
      "The server did not return a valid case list.",
    );
  },

  async getCase(caseId: string): Promise<ClinicalCase> {
    const response = await apiClient.get<unknown>(casePath(caseId));
    return readCase(response.data);
  },

  async createCase(input: CreateCaseInput): Promise<ClinicalCase> {
    const response = await apiClient.post<unknown>("/cases", input);
    return readCase(response.data);
  },

  async createRevision(caseId: string): Promise<ClinicalCase> {
    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "create_revision");
    const response = await apiClient.post<unknown>(
      `${casePath(caseId)}/revisions`,
    );
    return readCase(response.data);
  },

  /** The only status a doctor can request. The server moves a case to the others. */
  async setWorkflowStatus(
    caseId: string,
    status: Extract<CaseStatus, "ready_for_analysis">,
  ): Promise<ClinicalCase> {
    const response = await apiClient.patch<unknown>(
      `${casePath(caseId)}/status`,
      { status },
    );
    return readCase(response.data);
  },

  async updateCase(
    caseId: string,
    input: UpdateCaseInput,
  ): Promise<ClinicalCase> {
    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "case_information");
    const response = await apiClient.put<unknown>(casePath(caseId), input);
    return readCase(response.data);
  },

  async archiveCase(
    caseId: string,
    input: ArchiveCaseInput,
  ): Promise<ClinicalCase> {
    const current = await this.getCase(caseId);
    if (current.status === "processing") {
      throw new Error("A processing case cannot be archived.");
    }
    const response = await apiClient.post<unknown>(
      `${casePath(caseId)}/archive`,
      input,
    );
    return readCase(response.data);
  },

  async restoreCase(caseId: string): Promise<ClinicalCase> {
    const current = await this.getCase(caseId);
    assertCaseWriteAllowed(current, "restore_case");
    const response = await apiClient.post<unknown>(
      `${casePath(caseId)}/restore`,
    );
    return readCase(response.data);
  },

  async deleteDraftCase(caseId: string): Promise<void> {
    const current = await this.getCase(caseId);
    if (current.status !== "draft") {
      throw new Error("Only draft cases can be deleted.");
    }
    await apiClient.delete(casePath(caseId));
  },
};
