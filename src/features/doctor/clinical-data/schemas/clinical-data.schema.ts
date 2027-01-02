import { z } from "zod";
import { CLINICAL_FIELD_SCHEMA } from "../constants/clinical-fields.constants";
import type { ClinicalDataValues } from "../types/clinical-data.types";
import type { ClinicalFieldDefinition } from "../types/clinical-field.types";
import { getNumberIssue } from "../utils/number-limits";
import { getPregnancyHistoryInconsistency } from "../utils/pregnancy-history-validation";
import { isClinicalValuePresent } from "../utils/calculate-form-progress";

export const eligibilitySchema = z.strictObject({
  singletonPregnancyConfirmed: z.boolean().nullable(),
  prenatalFetalCardiacExamConfirmed: z.boolean().nullable(),
});

// Response values are independent of the current vocabulary. Older history
// terms remain readable, but new submissions require the live category list.
function issue(
  field: ClinicalFieldDefinition,
  value: unknown,
  writing: boolean,
) {
  if (value == null) return;
  switch (field.inputType) {
    case "number":
    case "number-array":
      return getNumberIssue(field, value);
    case "textarea":
      if (
        typeof value !== "string" ||
        Array.from(value).length > 5000 ||
        Array.from(value).some(
          (char) =>
            (char < " " && !"\t\n\r".includes(char)) ||
            (char >= "\x7f" && char <= "\x9f"),
        )
      )
        return "Use up to 5,000 characters without unsupported control characters.";
      return;
    case "select":
      if (!writing && typeof value === "string") return;
      if (
        typeof value === "number"
          ? !field.sourceCodes?.includes(value)
          : typeof value !== "string" ||
            value === "not_recorded" ||
            !field.allowedOptions?.some((option) => option.value === value)
      )
        return "Select a supported answer.";
      return;
    case "multiselect":
      if (
        !writing &&
        Array.isArray(value) &&
        value.every((item) => typeof item === "string" && item.trim())
      )
        return;
      if (
        !Array.isArray(value) ||
        value.length > (field.maximumItems ?? 0) ||
        value.some(
          (item) =>
            typeof item !== "string" ||
            !item.trim() ||
            item === "NA" ||
            item === "none_recorded" ||
            !field.allowedOptions?.some((option) => option.value === item),
        ) ||
        (value.includes("none") && value.length !== 1)
      )
        return "Check the selected history terms and selection limit. Confirmed absence must stand alone.";
  }
}

export function clinicalValuesSchema(
  fields: readonly ClinicalFieldDefinition[],
  complete: boolean,
  writing = true,
) {
  const shape = Object.fromEntries(
    fields.map((f) => [f.key, z.unknown().optional()]),
  );
  return z
    .strictObject(shape)
    .superRefine((data, ctx) => {
      const values: ClinicalDataValues = data;
      for (const field of fields) {
        const value = values[field.key];
        const message =
          issue(field, value, writing) ??
          (complete &&
          field.requiredForCompletion &&
          !isClinicalValuePresent(value)
            ? field.label + " is required."
            : undefined);
        if (message)
          ctx.addIssue({ code: "custom", path: [field.key], message });
      }
      const message = writing && getPregnancyHistoryInconsistency(values);
      if (message)
        ctx.addIssue({ code: "custom", path: ["pregnancies"], message });
    })
    .transform((data) => data as ClinicalDataValues);
}

export const clinicalDataSchema = clinicalValuesSchema(
  CLINICAL_FIELD_SCHEMA,
  true,
);
export const clinicalDraftSchema = clinicalValuesSchema(
  CLINICAL_FIELD_SCHEMA,
  false,
);

// The server stores a missing value as null, but older rows can still hold -1 or
// the portal's earlier spellings. It normalizes them on the next save. Reading
// them the same way keeps an old record open instead of rejecting all of it.
function readSaved(input: unknown) {
  if (!input || typeof input !== "object") return input;
  const values: Record<string, unknown> = { ...input };
  for (const { key, inputType } of CLINICAL_FIELD_SCHEMA) {
    const value = values[key];
    if (value === -1) values[key] = null;
    else if (inputType === "number-array" && Array.isArray(value))
      values[key] = value.map((item) => (item === -1 ? null : item));
    else if (inputType === "select" && typeof value === "string") {
      const text = value.trim().toLowerCase();
      values[key] = text === "" || text === "not_recorded" ? null : text;
    }
  }
  return values;
}

const timestamp = z.iso.datetime({ offset: true });
const percentage = z.number().min(0).max(100);
export const recordSchema = z
  .object({
    id: z.uuid(),
    caseId: z.uuid(),
    status: z.enum(["draft", "complete"]),
    values: z.preprocess(
      readSaved,
      clinicalValuesSchema(CLINICAL_FIELD_SCHEMA, false, false),
    ),
    eligibility: eligibilitySchema,
    completionPercentage: percentage,
    modelFieldCoveragePercentage: percentage,
    createdAt: timestamp,
    updatedAt: timestamp,
  })
  .refine(
    (record) =>
      record.status !== "complete" ||
      CLINICAL_FIELD_SCHEMA.every(
        (f) =>
          !f.requiredForCompletion ||
          isClinicalValuePresent(record.values[f.key]),
      ),
  );
