import { z } from "zod";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { casesApi } from "@/features/cases/api/cases.api";
import { getCasePermissions } from "@/features/cases/utils/case-permissions";
import { CLINICAL_FIELD_SCHEMA } from "../constants/clinical-fields.constants";
import {
  clinicalValuesSchema,
  eligibilitySchema,
  recordSchema,
} from "../schemas/clinical-data.schema";
import type {
  ClinicalDataResponse,
  SaveClinicalDataPayload,
  SaveClinicalDataResponse,
} from "../types/clinical-data.types";
import type { ClinicalFieldDefinition } from "../types/clinical-field.types";

function path(caseId: string) {
  if (!z.uuid().safeParse(caseId).success)
    throw new ApiError("invalid", "This case is unavailable.", 404);
  return `/cases/${caseId}/clinical-data`;
}

async function get(
  caseId: string,
  signal?: AbortSignal,
): Promise<ClinicalDataResponse> {
  const response = await apiClient.get<unknown>(path(caseId), { signal });
  const result = z
    .object({ data: recordSchema.nullable() })
    .safeParse(response.data);
  if (
    response.status !== 200 ||
    !result.success ||
    (result.data.data && result.data.data.caseId !== caseId)
  )
    throw new ApiError("invalid", "The clinical record could not be verified.");
  return result.data;
}

export const clinicalDataApi = {
  get,
  async save(
    caseId: string,
    payload: SaveClinicalDataPayload,
    fields: readonly ClinicalFieldDefinition[] = CLINICAL_FIELD_SCHEMA,
    expectedUpdate?: string | null,
  ): Promise<SaveClinicalDataResponse> {
    // PUT merges a partial values object. Completeness applies to the merged record.
    const input = z
      .strictObject({
        mode: z.enum(["draft", "complete"]),
        values: clinicalValuesSchema(fields, false),
        eligibility: eligibilitySchema.partial().optional(),
      })
      .safeParse(payload);
    if (!input.success)
      throw new ApiError(
        "invalid",
        "Check the clinical fields before saving.",
        422,
      );
    const current = await casesApi.getCase(caseId);
    if (!getCasePermissions(current).canEditClinicalData)
      throw new ApiError("http", "This case is now read-only.", 409);
    if (expectedUpdate !== undefined) {
      const previous = await get(caseId);
      if ((previous.data?.updatedAt ?? null) !== expectedUpdate)
        throw new ApiError(
          "http",
          "The saved clinical record changed. Review it before saving.",
          409,
        );
    }
    const response = await apiClient.put<unknown>(path(caseId), input.data);
    const result = z
      .object({ data: recordSchema, message: z.string().min(1) })
      .safeParse(response.data);
    if (
      response.status !== 200 ||
      !result.success ||
      result.data.data.caseId !== caseId ||
      result.data.data.status !== payload.mode
    )
      throw new ApiError(
        "invalid",
        "The server did not confirm the clinical save.",
      );
    return { data: result.data.data, message: "Clinical record saved." };
  },
};
