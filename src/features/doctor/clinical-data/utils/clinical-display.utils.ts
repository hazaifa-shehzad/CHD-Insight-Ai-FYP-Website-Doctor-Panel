import type { ClinicalDataValues } from "../types/clinical-data.types";
import { CLINICAL_FIELD_SCHEMA } from "../constants/clinical-fields.constants";

export function formatClinicalValue(value: unknown, required = false): string {
  if (
    value == null ||
    value === "" ||
    value === -1 ||
    (Array.isArray(value) && !value.length)
  )
    return required ? "Missing required value" : "Not recorded";
  if (Array.isArray(value))
    return value.map((item) => formatClinicalValue(item)).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function formatSavedField(
  values: ClinicalDataValues,
  key: keyof ClinicalDataValues,
) {
  const field = CLINICAL_FIELD_SCHEMA.find((f) => f.key === key);
  const value = values[key];
  if (field?.inputType === "select") {
    if (typeof value === "number" && value !== -1)
      return "Source code " + value;
    if (typeof value === "string")
      return (
        field.allowedOptions?.find((o) => o.value === value)?.label ?? value
      );
  }
  if (
    field?.inputType === "multiselect" &&
    Array.isArray(value) &&
    value.length
  ) {
    return value
      .map((item) =>
        item === "none"
          ? "None (confirmed)"
          : String(item).replaceAll("_", " "),
      )
      .join(", ");
  }
  return formatClinicalValue(value);
}
