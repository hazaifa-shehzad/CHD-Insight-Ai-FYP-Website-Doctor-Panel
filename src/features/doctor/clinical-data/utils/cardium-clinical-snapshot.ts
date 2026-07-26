import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";

export const CARDIUM_SCHEMA_VERSION = "cardium-26-v0-provisional" as const;
export const CARDIUM_REPORT_FIELDS = CLINICAL_FIELD_SCHEMA.filter((field) => field.reportVisibility === "summary").map((field) => field.key);

export function getCardiumClinicalCompletion(values: ClinicalDataDraftValues | undefined): number {
  if (!values) return 0;
  const required = CLINICAL_FIELD_SCHEMA.filter((field) => field.requiredForAnalysis);
  const complete = required.filter((field) => {
    const value = values[field.key];
    return Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== "";
  }).length;
  return required.length ? Math.round((complete / required.length) * 100) : 0;
}

export function getCardiumSnapshot(values: ClinicalDataDraftValues): ClinicalDataDraftValues {
  return Object.fromEntries(CLINICAL_FIELD_SCHEMA.flatMap((field) => values[field.key] === undefined ? [] : [[field.key, values[field.key]]])) as ClinicalDataDraftValues;
}
