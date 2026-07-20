import {
  CLINICAL_SECTIONS,
  REQUIRED_CLINICAL_FIELDS,
} from "@/features/clinical-data/constants/clinical-sections.constants";
import type {
  ClinicalDataDraftValues,
  ClinicalDataValues,
} from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

export const isClinicalValuePresent = (
  value: ClinicalDataValues[keyof ClinicalDataValues] | undefined,
): boolean => {
  if (typeof value === "number") {
    return Number.isFinite(value);
  }

  return typeof value === "string" && value.trim().length > 0;
};

export const calculateFormProgress = (
  values: ClinicalDataDraftValues,
): number => {
  if (REQUIRED_CLINICAL_FIELDS.length === 0) {
    return 100;
  }

  const completed = REQUIRED_CLINICAL_FIELDS.filter((field) =>
    isClinicalValuePresent(values[field]),
  ).length;

  return Math.round((completed / REQUIRED_CLINICAL_FIELDS.length) * 100);
};

export const calculateSectionProgress = (
  values: ClinicalDataDraftValues,
): Record<ClinicalSectionId, number> =>
  CLINICAL_SECTIONS.reduce<Record<ClinicalSectionId, number>>(
    (result, section) => {
      const requiredFields = section.fields.filter((field) => field.required);
      const completed = requiredFields.filter((field) =>
        isClinicalValuePresent(values[field.name]),
      ).length;

      result[section.id] =
        requiredFields.length === 0
          ? 100
          : Math.round((completed / requiredFields.length) * 100);

      return result;
    },
    {
      "maternal-information": 0,
      "pregnancy-information": 0,
      "fetal-information": 0,
      "ultrasound-measurements": 0,
      "medical-history": 100,
    },
  );
