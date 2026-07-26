import { CLINICAL_SECTIONS, REQUIRED_CLINICAL_FIELDS } from "@/features/clinical-data/constants/clinical-sections.constants";
import type { ClinicalDataDraftValues, ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

export const isClinicalValuePresent = (value: ClinicalDataValues[keyof ClinicalDataValues] | undefined): boolean => {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  return typeof value === "string" && value.trim().length > 0 && value !== "NOT_RECORDED";
};

export const calculateFormProgress = (values: ClinicalDataDraftValues): number => {
  const complete = REQUIRED_CLINICAL_FIELDS.filter((field) => isClinicalValuePresent(values[field.key])).length;
  return REQUIRED_CLINICAL_FIELDS.length === 0 ? 0 : Math.round((complete / REQUIRED_CLINICAL_FIELDS.length) * 100);
};

export const getMissingRequiredFieldLabels = (values: ClinicalDataDraftValues | undefined): string[] =>
  REQUIRED_CLINICAL_FIELDS.filter((field) => !isClinicalValuePresent(values?.[field.key])).map((field) => field.label);

export const calculateSectionProgress = (values: ClinicalDataDraftValues): Record<ClinicalSectionId, number> =>
  CLINICAL_SECTIONS.reduce((result, section) => {
    const required = section.fields.filter((field) => field.requiredForAnalysis);
    const complete = required.filter((field) => isClinicalValuePresent(values[field.key])).length;
    result[section.id] = required.length === 0 ? 0 : Math.round((complete / required.length) * 100);
    return result;
  }, {} as Record<ClinicalSectionId, number>);
