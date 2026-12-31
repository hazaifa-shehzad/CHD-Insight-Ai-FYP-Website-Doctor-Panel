import axios from "axios";
import type { ClinicalFieldDefinition } from "@/features/doctor/clinical-data/types/clinical-field.types";

export interface ClinicalHistoryOption {
  key: string;
  label: string;
  category: "HEREDITARY" | "PATHOLOGICAL" | "PHARMACOLOGICAL";
  active: boolean;
}
export interface ClinicalSchemaResponse { schemaVersion: string; fields: readonly ClinicalFieldDefinition[]; }
export interface ClinicalHistoryOptionsResponse { options: readonly ClinicalHistoryOption[]; source: string; }

const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1", withCredentials: true, timeout: 15_000 });

export const clinicalSchemaApi = {
  async getSchema(): Promise<ClinicalSchemaResponse> {
    return (await client.get<ClinicalSchemaResponse>("/clinical-data/schema")).data;
  },
  async getHistoryOptions(): Promise<ClinicalHistoryOptionsResponse> {
    return (await client.get<ClinicalHistoryOptionsResponse>("/clinical-data/history-options")).data;
  },
};
