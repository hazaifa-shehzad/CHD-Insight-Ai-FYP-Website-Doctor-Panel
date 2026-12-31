import { CLINICAL_FIELD_SCHEMA } from "@/features/doctor/clinical-data/constants/clinical-fields.constants";

export function formatClinicalValue(value: unknown, required = false): string {
  if (value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0)) {
    return required ? "Missing required value" : "Not recorded";
  }
  if (Array.isArray(value)) return value.map((item) => formatClinicalValue(item)).join(", ");
  const option = CLINICAL_FIELD_SCHEMA.flatMap((field) => field.allowedOptions ?? []).find((item) => item.value === value);
  if (option) return option.label;
  // Text the doctor typed is shown as typed. Only codes like RISK_HIGH are tidied.
  if (typeof value === "string" && /\s/.test(value)) return value;
  return String(value).replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
