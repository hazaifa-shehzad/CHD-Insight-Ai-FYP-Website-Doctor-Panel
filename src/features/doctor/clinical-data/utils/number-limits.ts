import type { ClinicalFieldDefinition } from "@/features/clinical-data/types/clinical-field.types";

/** What is wrong with a number, in plain words. Undefined when it is fine or empty. */
export function getNumberIssue(
  field: ClinicalFieldDefinition,
  value: unknown,
): string | undefined {
  if (field.inputType !== "number" || typeof value !== "number") return undefined;
  if (field.integerOnly && !Number.isInteger(value)) return "Enter a whole number.";

  const { minimum, maximum, unit } = field;
  const isTooLow = minimum !== undefined && value < minimum;
  const isTooHigh = maximum !== undefined && value > maximum;
  if (!isTooLow && !isTooHigh) return undefined;

  const suffix = unit ? (unit === "%" ? unit : ` ${unit}`) : "";
  if (minimum !== undefined && maximum !== undefined) {
    return `${field.label} must be from ${minimum} to ${maximum}${suffix}.`;
  }
  return isTooLow
    ? `${field.label} must be ${minimum}${suffix} or more.`
    : `${field.label} must be ${maximum}${suffix} or less.`;
}
