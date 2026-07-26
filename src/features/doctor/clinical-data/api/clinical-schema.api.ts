import axios from "axios";
import { CLINICAL_FIELD_SCHEMA } from "@/features/doctor/clinical-data/constants/clinical-fields.constants";
import { DEMONSTRATION_HISTORY_OPTIONS, type ClinicalHistoryOption } from "@/features/clinical-data/config/clinical-feature-schema";
import type { ClinicalFieldDefinition } from "@/features/doctor/clinical-data/types/clinical-field.types";

export interface ClinicalSchemaResponse { schemaVersion: string; fields: readonly ClinicalFieldDefinition[]; }
export interface ClinicalHistoryOptionsResponse { options: readonly ClinicalHistoryOption[]; source: "demonstration" | "backend"; }

const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1", withCredentials: true, timeout: 15_000 });
const useMock = !process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_USE_MOCK_API === "true";

export const clinicalSchemaApi = {
  async getSchema(): Promise<ClinicalSchemaResponse> {
    if (useMock) return { schemaVersion: "cardium-26-v0-provisional", fields: CLINICAL_FIELD_SCHEMA };
    return (await client.get<ClinicalSchemaResponse>("/clinical-data/schema")).data;
  },
  async getHistoryOptions(): Promise<ClinicalHistoryOptionsResponse> {
    if (useMock) return { options: DEMONSTRATION_HISTORY_OPTIONS, source: "demonstration" };
    return (await client.get<ClinicalHistoryOptionsResponse>("/clinical-data/history-options")).data;
  },
};
