import { z } from "zod";
import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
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
  for (const field of CLINICAL_FIELD_SCHEMA) {
    if (!field.requiredForAnalysis) continue;
    const value = values[field.key as keyof typeof values];
    if (value === undefined || value === null || value === "") {
      context.addIssue({ code: "custom", path: [field.key], message: `${field.label} is required.` });
    }
  }
  const integerFields = CLINICAL_FIELD_SCHEMA.filter((field) => field.integerOnly);
  for (const field of integerFields) {
    const key = field.key;
    const value = values[key as keyof typeof values];
    if (value !== undefined && (!Number.isInteger(value) || Number(value) < 0)) {
      context.addIssue({ code: "custom", path: [key], message: "Enter a non-negative whole number." });
    }
  }
  const pregnancyIssue = getPregnancyHistoryInconsistency(values);
  if (pregnancyIssue) {
    context.addIssue({ code: "custom", path: ["pregnancies"], message: pregnancyIssue });
  }
});

export const clinicalDataSchema = withClinicalValidation;
export const clinicalDraftSchema = shapeSchema.superRefine((values, context) => {
  const integerFields = CLINICAL_FIELD_SCHEMA.filter((field) => field.integerOnly);
  for (const field of integerFields) {
    const key = field.key;
    const value = values[key as keyof typeof values];
    if (value !== undefined && (!Number.isInteger(value) || Number(value) < 0)) {
      context.addIssue({ code: "custom", path: [key], message: "Enter a non-negative whole number." });
    }
  }
});
export type ClinicalDataSchemaValues = z.infer<typeof shapeSchema> & ClinicalDataDraftValues;
