import { z } from "zod";
import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { CLINICAL_FIELD_SCHEMA } from "../constants/clinical-fields.constants";
import type { ClinicalFieldDefinition } from "../types/clinical-field.types";

const text = z.string().trim().min(1);
const sourceSchema = z.object({
  schemaVersion: z.literal("fold2_backend_validation_v1"),
  fields: z
    .array(
      z.object({
        key: text,
        rawDatasetKey: text,
        modelMappingKey: text,
        section: text,
        inputType: text,
        integerOnly: z.boolean(),
        maximumItems: z.int().positive().nullish(),
        provisional: z.literal(true),
        allowedOptions: z
          .array(z.object({ value: z.union([text, z.int()]), label: text }))
          .nullish(),
      }),
    )
    .length(26),
});
const vocabularySchema = z.object({
  source: z.literal("backend"),
  options: z.array(
    z.object({
      key: text,
      label: text,
      category: z.enum(["HEREDITARY", "PATHOLOGICAL", "PHARMACOLOGICAL"]),
      active: z.boolean(),
    }),
  ),
});
export type ClinicalSchemaResponse = z.infer<typeof sourceSchema>;
export type ClinicalHistoryOptionsResponse = z.infer<typeof vocabularySchema>;

function unavailable(): never {
  throw new ApiError(
    "invalid",
    "Clinical field definitions could not be verified. Refresh before editing.",
  );
}

async function fetchContract<T>(
  path: string,
  schema: z.ZodType<T>,
  signal?: AbortSignal,
) {
  const response = await apiClient.get<unknown>(path, { signal });
  const result = schema.safeParse(response.data);
  if (response.status !== 200 || !result.success) unavailable();
  return result.data;
}

export const clinicalSchemaApi = {
  getSchema: (signal?: AbortSignal) =>
    fetchContract("/clinical-data/schema", sourceSchema, signal),
  getHistoryOptions: (signal?: AbortSignal) =>
    fetchContract("/clinical-data/history-options", vocabularySchema, signal),
};

// Keep the existing section layout. Restrict the live controls to the reviewed
// contract and active entries from the correct history category.
export function bindClinicalFields(
  schema: ClinicalSchemaResponse,
  history: ClinicalHistoryOptionsResponse,
): ClinicalFieldDefinition[] {
  return CLINICAL_FIELD_SCHEMA.map((field) => {
    if (field.key === "clinicalNotes") return field;
    const remote = schema.fields.find((f) => f.key === field.key);
    if (
      !remote ||
      remote.modelMappingKey !== field.modelMappingKey ||
      remote.rawDatasetKey !== field.rawDatasetKey ||
      remote.inputType !== field.inputType ||
      remote.section !== field.section ||
      remote.integerOnly !== field.integerOnly ||
      (remote.maximumItems ?? undefined) !== field.maximumItems
    )
      unavailable();
    const options = remote.allowedOptions ?? [];
    if (field.inputType === "select") {
      const codes = field.sourceCodes ?? [];
      if (
        options.length !== codes.length ||
        !codes.every((code) => options.some((o) => o.value === code))
      )
        unavailable();
      return {
        ...field,
        allowedOptions: [
          ...(field.allowedOptions ?? []),
          ...options,
          { label: "Not recorded", value: "not_recorded" },
        ],
      };
    }
    if (field.inputType === "multiselect") {
      const category = remote.rawDatasetKey
        .replace(/_history$/, "")
        .toUpperCase();
      const entries = history.options.filter(
        (o) => o.category === category && o.active,
      );
      if (
        !entries.length ||
        entries.some(
          ({ key }) =>
            ["NA", "none_recorded"].includes(key) ||
            !options.some((o) => o.value === key),
        ) ||
        entries.some(
          (o, index) => entries.findIndex((e) => e.key === o.key) !== index,
        )
      )
        unavailable();
      return {
        ...field,
        allowedOptions: entries.map(({ key, label }) => ({
          value: key,
          label:
            key === "none" ? "None (confirmed)" : label.replaceAll("_", " "),
        })),
      };
    }
    return field;
  });
}
