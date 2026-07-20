import {
  CLINICAL_SECTIONS,
  REQUIRED_CLINICAL_FIELDS,
} from "@/features/clinical-data/constants/clinical-sections.constants";
import type {
  ClinicalDataDraftValues,
  ClinicalDataValues,
} from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalFieldDefinition } from "@/features/clinical-data/types/clinical-field.types";
import { isClinicalValuePresent } from "@/features/clinical-data/utils/calculate-form-progress";

export const EMPTY_CLINICAL_DATA: ClinicalDataDraftValues = {};

export function normalizeClinicalData(
  values: ClinicalDataValues,
): ClinicalDataValues;
export function normalizeClinicalData(
  values: ClinicalDataDraftValues,
): ClinicalDataDraftValues;
export function normalizeClinicalData(
  values: ClinicalDataDraftValues,
): ClinicalDataDraftValues {
  const normalized: ClinicalDataDraftValues = {};

  for (const [key, value] of Object.entries(values) as Array<
    [
      keyof ClinicalDataValues,
      ClinicalDataValues[keyof ClinicalDataValues] | undefined,
    ]
  >) {
    if (typeof value === "string") {
      const trimmedValue = value.trim();
      if (trimmedValue) {
        Object.assign(normalized, { [key]: trimmedValue });
      }
      continue;
    }

    if (typeof value === "number" && Number.isFinite(value)) {
      Object.assign(normalized, { [key]: value });
    }
  }

  return normalized;
}

const ALL_CLINICAL_FIELDS: readonly ClinicalFieldDefinition[] =
  CLINICAL_SECTIONS.flatMap((section) => section.fields);

export const getClinicalFieldLabel = (name: keyof ClinicalDataValues): string =>
  ALL_CLINICAL_FIELDS.find((field) => field.name === name)?.label ??
  String(name);

export const getMissingRequiredFields = (
  values: ClinicalDataDraftValues,
): Array<keyof ClinicalDataValues> =>
  REQUIRED_CLINICAL_FIELDS.filter(
    (field) => !isClinicalValuePresent(values[field]),
  );

export const getMissingRequiredFieldLabels = (
  values: ClinicalDataDraftValues,
): string[] => getMissingRequiredFields(values).map(getClinicalFieldLabel);
