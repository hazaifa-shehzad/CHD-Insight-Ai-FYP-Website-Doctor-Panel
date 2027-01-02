import type { AxiosResponse } from "axios";
import type { z } from "zod";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import {
  archiveCaseSchema,
  caseIdSchema,
  caseListSchema,
  caseQuerySchema,
  caseRecordSchema,
  newCaseSchema,
} from "../schemas/case.schema";
import type {
  ArchiveCaseInput,
  CaseListQuery,
  CaseListResponse,
  ClinicalCase,
  CreateCaseInput,
  UpdateCaseInput,
} from "../types/case.types";
import {
  getCasePermissions,
  type CasePermissions,
} from "../utils/case-permissions";

function validate<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success)
    throw new ApiError("invalid", "Check the case fields and try again.", 422);
  return result.data;
}

function casePath(id: string) {
  if (!caseIdSchema.safeParse(id).success) {
    throw new ApiError("invalid", "This case is unavailable.", 404);
  }
  return `/cases/${id}`;
}

function record(
  response: AxiosResponse<unknown>,
  code: number,
  id?: string,
): ClinicalCase {
  const result = caseRecordSchema.safeParse(response.data);
  if (
    response.status !== code ||
    !result.success ||
    (id && result.data.id !== id)
  ) {
    throw new ApiError(
      "invalid",
      "The server did not return the expected case.",
    );
  }
  return result.data;
}

async function getCase(id: string, signal?: AbortSignal) {
  return record(
    await apiClient.get<unknown>(casePath(id), { signal }),
    200,
    id,
  );
}

async function checkAction(
  id: string,
  permission: keyof Omit<CasePermissions, "message">,
  version?: string,
) {
  const current = await getCase(id);
  if (
    !getCasePermissions(current)[permission] ||
    (version && version !== current.updatedAt)
  ) {
    throw new ApiError(
      "http",
      "The case has changed. Reopen it before continuing.",
      409,
    );
  }
  return current;
}

function metadata(input: CreateCaseInput | UpdateCaseInput) {
  // Whitelist the five case fields. Omission preserves notes on PUT, null clears them.
  const fields = validate(newCaseSchema, input);
  if (fields.clinicalNotes?.trim() === "") fields.clinicalNotes = null;
  return fields;
}

function confirm(condition: boolean) {
  if (!condition)
    throw new ApiError("invalid", "The server did not confirm this change.");
}

export const casesApi = {
  getCase,
  async getCases(
    query: CaseListQuery,
    signal?: AbortSignal,
  ): Promise<CaseListResponse> {
    const params = validate(caseQuerySchema, query);
    const response = await apiClient.get<unknown>("/cases", { params, signal });
    const result = caseListSchema.safeParse(response.data);
    if (
      response.status !== 200 ||
      !result.success ||
      result.data.page !== params.page ||
      result.data.pageSize !== params.pageSize
    ) {
      throw new ApiError(
        "invalid",
        "The server did not return the requested case list.",
      );
    }
    return result.data;
  },

  async createCase(input: CreateCaseInput) {
    const created = record(
      await apiClient.post<unknown>("/cases", metadata(input)),
      201,
    );
    confirm(created.status === "draft" && !created.revisionOfCaseId);
    return created;
  },

  async updateCase(id: string, input: UpdateCaseInput, version?: string) {
    const fields = metadata(input);
    const original = await checkAction(id, "canEditCaseInformation", version);
    const saved = record(
      await apiClient.put<unknown>(casePath(id), fields),
      200,
      id,
    );
    confirm(saved.caseReference === original.caseReference);
    return saved;
  },

  async archiveCase(id: string, input: ArchiveCaseInput) {
    const body = validate(archiveCaseSchema, input);
    await checkAction(id, "canArchiveCase");
    const archived = record(
      await apiClient.post<unknown>(casePath(id) + "/archive", body),
      200,
      id,
    );
    confirm(archived.status === "archived");
    return archived;
  },

  async restoreCase(id: string) {
    await checkAction(id, "canRestoreCase");
    const restored = record(
      await apiClient.post<unknown>(casePath(id) + "/restore"),
      200,
      id,
    );
    confirm(restored.status !== "archived");
    return restored;
  },

  async createRevision(id: string) {
    const original = await checkAction(id, "canCreateRevision");
    const draft = record(
      await apiClient.post<unknown>(casePath(id) + "/revisions"),
      201,
    );
    confirm(
      draft.id !== id &&
        draft.caseReference !== original.caseReference &&
        draft.status === "draft" &&
        draft.revisionOfCaseId === id,
    );
    return draft;
  },

  async setWorkflowStatus(id: string, status: "ready_for_analysis") {
    if (status !== "ready_for_analysis")
      throw new ApiError("invalid", "Unsupported status.", 422);
    const saved = record(
      await apiClient.patch<unknown>(casePath(id) + "/status", { status }),
      200,
      id,
    );
    confirm(saved.status === status);
    return saved;
  },
};
