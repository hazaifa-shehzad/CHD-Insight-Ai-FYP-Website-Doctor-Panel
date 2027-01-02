import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";

const OUTCOME_KEYS = [
  "vaginalBirths",
  "cesareanSections",
  "miscarriages",
  "ectopicPregnancies",
] as const;

export function getPregnancyHistoryInconsistency(
  values: ClinicalDataDraftValues,
): string | undefined {
  if (values.pregnancies == null) return undefined;
  const outcomes = OUTCOME_KEYS.reduce(
    (total, key) => total + (values[key] ?? 0),
    0,
  );
  return outcomes > values.pregnancies
    ? "Pregnancy outcomes cannot be greater than pregnancies."
    : undefined;
}
