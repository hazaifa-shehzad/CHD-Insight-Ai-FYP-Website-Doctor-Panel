import type { ClinicalFieldDefinition } from "../types/clinical-field.types";

export function getNumberIssue(
  field: ClinicalFieldDefinition,
  value: unknown,
): string | undefined {
  if (value == null) return;
  if (field.inputType === "number") {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
      return "Enter a whole number of zero or more.";
  }
  if (field.inputType !== "number-array") return;
  const items = Array.isArray(value) ? value : [value];
  if (items.length > (field.maximumItems ?? 1)) return "Too many observations.";
  if (
    items.some(
      (item) =>
        item !== null &&
        (typeof item !== "number" || !Number.isFinite(item) || item === -1),
    )
  ) {
    return "Enter a finite measurement. Leave missing observations blank instead of entering -1.";
  }
}

// Keep an invalid entry invalid until corrected. Never turn a blank into zero.
export function parseObservation(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(trimmed)) return NaN;
  return Number(trimmed);
}
