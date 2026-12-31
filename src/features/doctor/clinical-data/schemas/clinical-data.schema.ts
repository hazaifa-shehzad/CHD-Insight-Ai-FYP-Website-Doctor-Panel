import { z } from "zod";
import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
import { getNumberIssue } from "@/features/clinical-data/utils/number-limits";
import { getPregnancyHistoryInconsistency } from "@/features/clinical-data/utils/pregnancy-history-validation";

const fieldShape = Object.fromEntries(
  CLINICAL_FIELD_SCHEMA.map((field) => {
    if (field.inputType === "number") return [field.key, z.number().finite().optional()];
    if (field.inputType === "multiselect") return [field.key, z.array(z.string()).optional()];
    return [field.key, z.string().trim().optional()];
  }),
);

const shapeSchema = z.object(fieldShape);
const withClinicalValidation = shapeSchema.superRefine((values, context) => {
  // One pass in form order, so the first error is the first field on the page.
  for (const field of CLINICAL_FIELD_SCHEMA) {
    const value = values[field.key as keyof typeof values];
    const isEmpty = value === undefined || value === null || value === "";
    const message =
      field.requiredForAnalysis && isEmpty
        ? `${field.label} is required.`
        : getNumberIssue(field, value);
    if (message) context.addIssue({ code: "custom", path: [field.key], message });
  }
  const pregnancyIssue = getPregnancyHistoryInconsistency(values);
  if (pregnancyIssue) {
    context.addIssue({ code: "custom", path: ["pregnancies"], message: pregnancyIssue });
  }
});

export const clinicalDataSchema = withClinicalValidation;
export const clinicalDraftSchema = shapeSchema.superRefine((values, context) => {
  for (const field of CLINICAL_FIELD_SCHEMA) {
    const message = getNumberIssue(field, values[field.key as keyof typeof values]);
    if (message) context.addIssue({ code: "custom", path: [field.key], message });
  }
});
export type ClinicalDataSchemaValues = z.infer<typeof shapeSchema> & ClinicalDataDraftValues;
