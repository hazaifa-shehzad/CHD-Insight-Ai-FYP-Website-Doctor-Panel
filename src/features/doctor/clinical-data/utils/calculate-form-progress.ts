import {
  CLINICAL_SECTIONS,
  REQUIRED_CLINICAL_FIELDS,
} from "@/features/clinical-data/constants/clinical-sections.constants";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";
import { getNumberIssue } from "@/features/clinical-data/utils/number-limits";

export const isClinicalValuePresent = (value: unknown): boolean => {
  if (Array.isArray(value)) return value.some(isClinicalValuePresent);
  if (typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value) && value !== -1;
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !["NA", "NOT_RECORDED"].includes(value.trim().toUpperCase())
  );
};

export const calculateFormProgress = (
  values: ClinicalDataDraftValues,
): number => {
  const complete = REQUIRED_CLINICAL_FIELDS.filter((field) =>
    isClinicalValuePresent(values[field.key]),
  ).length;
  return REQUIRED_CLINICAL_FIELDS.length === 0
    ? 0
    : Math.round((complete / REQUIRED_CLINICAL_FIELDS.length) * 100);
};

export const getMissingRequiredFieldLabels = (
  values: ClinicalDataDraftValues | undefined,
): string[] =>
  REQUIRED_CLINICAL_FIELDS.filter(
    (field) => !isClinicalValuePresent(values?.[field.key]),
  ).map((field) => field.label);

export interface SectionStatus {
  required: number;
  requiredLeft: number;
  filled: number;
  total: number;
  /** Numbers outside the allowed limits. */
  invalid: number;
}

/** Counts for the section list. An answer of "not recorded" is not counted. */
export const calculateSectionStatus = (
  values: ClinicalDataDraftValues,
): Record<ClinicalSectionId, SectionStatus> =>
  Object.fromEntries(
    CLINICAL_SECTIONS.map(({ id, fields }) => {
      const isFilled = (field: (typeof fields)[number]) =>
        isClinicalValuePresent(values[field.key]);
      const required = fields.filter((field) => field.requiredForCompletion);
      return [
        id,
        {
          required: required.length,
          requiredLeft: required.filter((field) => !isFilled(field)).length,
          filled: fields.filter(isFilled).length,
          total: fields.length,
          invalid: fields.filter((field) =>
            getNumberIssue(field, values[field.key]),
          ).length,
        },
      ];
    }),
  ) as Record<ClinicalSectionId, SectionStatus>;
