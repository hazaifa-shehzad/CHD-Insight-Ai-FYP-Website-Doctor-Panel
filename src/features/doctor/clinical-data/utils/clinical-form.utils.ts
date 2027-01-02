import type {
  ClinicalDataRecord,
  ClinicalDataValues,
  ClinicalEligibility,
  ClinicalRecordStatus,
  SaveClinicalDataPayload,
} from "../types/clinical-data.types";

export const emptyEligibility: ClinicalEligibility = {
  singletonPregnancyConfirmed: null,
  prenatalFetalCardiacExamConfirmed: null,
};

// Only transmit edits. The server merges omitted keys, including both eligibility
// answers. Array position, repeated measurements, false and zero are meaningful.
export function clinicalChanges(
  previous: ClinicalDataRecord | null,
  current: ClinicalDataValues,
  answers: ClinicalEligibility,
  mode: ClinicalRecordStatus,
): SaveClinicalDataPayload {
  const values: ClinicalDataValues = {};
  for (const key of Object.keys(current) as (keyof ClinicalDataValues)[]) {
    const next = current[key];
    if (
      next === undefined ||
      JSON.stringify(next) === JSON.stringify(previous?.values[key])
    )
      continue;
    Object.assign(values, { [key]: next === "" ? null : next });
  }
  const eligibility: Partial<ClinicalEligibility> = {};
  for (const key of Object.keys(answers) as (keyof ClinicalEligibility)[]) {
    if (answers[key] !== (previous?.eligibility[key] ?? null))
      eligibility[key] = answers[key];
  }
  return {
    mode,
    values,
    ...(Object.keys(eligibility).length ? { eligibility } : {}),
  };
}
