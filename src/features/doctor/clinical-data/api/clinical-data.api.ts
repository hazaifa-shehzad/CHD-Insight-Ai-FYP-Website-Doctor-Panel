import axios from "axios";
import type {
  ClinicalDataRecord,
  ClinicalDataResponse,
  SaveClinicalDataPayload,
  SaveClinicalDataResponse,
} from "@/features/clinical-data/types/clinical-data.types";
import { calculateFormProgress } from "@/features/clinical-data/utils/calculate-form-progress";
import { casesApi } from "@/features/cases/api/cases.api";
import { assertCaseWriteAllowed } from "@/features/cases/utils/case-permissions";
import { normalizeClinicalData, toCardiumRawClinicalPayload } from "@/features/doctor/clinical-data/utils/clinical-form.utils";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1",
  withCredentials: true,
  timeout: 20_000,
});

const MOCK_CLINICAL_DATA_STORAGE_KEY = "chd-insight-ai.mock-clinical-data.v1";

function loadMockStore(): Map<string, ClinicalDataRecord> {
  if (typeof window === "undefined") return new Map();

  try {
    const savedRecords = window.localStorage.getItem(
      MOCK_CLINICAL_DATA_STORAGE_KEY,
    );
    if (!savedRecords) return new Map();

    const parsedRecords: unknown = JSON.parse(savedRecords);
    return Array.isArray(parsedRecords)
      ? new Map(parsedRecords as Array<[string, ClinicalDataRecord]>)
      : new Map();
  } catch {
    return new Map();
  }
}

function saveMockStore(store: Map<string, ClinicalDataRecord>): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      MOCK_CLINICAL_DATA_STORAGE_KEY,
      JSON.stringify([...store.entries()]),
    );
  } catch {
    // Demo persistence is best-effort; the in-memory store remains usable.
  }
}

const mockStore = loadMockStore();

const isMockApiEnabled = (): boolean =>
  !process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_USE_MOCK_API === "true";
const isNetworkUnavailable = (error: unknown) =>
  axios.isAxiosError(error) && !error.response;

const createMockRecord = (
  caseId: string,
  payload: SaveClinicalDataPayload,
): ClinicalDataRecord => {
  const existing = mockStore.get(caseId);
  const now = new Date().toISOString();
  const record: ClinicalDataRecord = {
    id: existing?.id ?? `clinical-${crypto.randomUUID()}`,
    caseId,
    values: payload.values,
    status: payload.mode,
    completionPercentage: calculateFormProgress(payload.values),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  mockStore.set(caseId, record);
  saveMockStore(mockStore);
  return record;
};

export const clinicalDataApi = {
  async get(caseId: string): Promise<ClinicalDataResponse> {
    if (isMockApiEnabled()) {
      return { data: mockStore.get(caseId) ?? null };
    }

    try {
      const response = await api.get<ClinicalDataResponse>(
        `/cases/${caseId}/clinical-data`,
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      return { data: mockStore.get(caseId) ?? null };
    }
  },

  async save(
    caseId: string,
    payload: SaveClinicalDataPayload,
  ): Promise<SaveClinicalDataResponse> {
    const clinicalCase = await casesApi.getCase(caseId);
    assertCaseWriteAllowed(clinicalCase, "clinical_data");

    const normalizedValues = normalizeClinicalData(payload.values);
    const rawPayload = toCardiumRawClinicalPayload(caseId, normalizedValues, new Date().toISOString());

    if (isMockApiEnabled()) {
      const record = createMockRecord(caseId, { ...payload, values: normalizedValues });
      return {
        data: record,
        message:
          payload.mode === "draft"
            ? "Clinical draft saved."
            : "Clinical data completed.",
      };
    }

    try {
      const response = await api.put<SaveClinicalDataResponse>(
        `/cases/${caseId}/clinical-data`,
        { ...payload, values: normalizedValues, rawPayload },
      );
      return response.data;
    } catch (error) {
      if (!isNetworkUnavailable(error)) throw error;
      const record = createMockRecord(caseId, payload);
      return {
        data: record,
        message:
          payload.mode === "draft"
            ? "Clinical draft saved."
            : "Clinical data completed.",
      };
    }
  },
};
