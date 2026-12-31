import axios from "axios";
import { z } from "zod";

import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import type {
  ClinicalDataResponse,
  SaveClinicalDataPayload,
  SaveClinicalDataResponse,
} from "@/features/clinical-data/types/clinical-data.types";
import {
  normalizeClinicalData,
  toCardiumRawClinicalPayload,
} from "@/features/clinical-data/utils/clinical-form.utils";
import { checkResponse } from "@/lib/api-response";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 20_000,
});

const recordSchema = z.object({
  id: z.string().min(1),
  caseId: z.string().min(1),
  status: z.enum(["draft", "complete"]),
  values: z.object({}),
});

export const clinicalDataApi = {
  async get(caseId: string): Promise<ClinicalDataResponse> {
    const response = await api.get<unknown>(
      `/cases/${encodeURIComponent(caseId)}/clinical-data`,
    );
    return checkResponse<ClinicalDataResponse>(
      response.data,
      z.object({ data: recordSchema.nullable() }),
      "The server did not return a valid clinical record.",
    );
  },

  async save(
    caseId: string,
    payload: SaveClinicalDataPayload,
  ): Promise<SaveClinicalDataResponse> {
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "clinical_data");

    const values = normalizeClinicalData(payload.values);
    const rawPayload = toCardiumRawClinicalPayload(
      caseId,
      values,
      new Date().toISOString(),
    );
    const response = await api.put<unknown>(
      `/cases/${encodeURIComponent(caseId)}/clinical-data`,
      { ...payload, values, rawPayload },
    );
    return checkResponse<SaveClinicalDataResponse>(
      response.data,
      z.object({ data: recordSchema, message: z.string().min(1) }),
      "The server did not confirm that the clinical data was saved.",
    );
  },
};
