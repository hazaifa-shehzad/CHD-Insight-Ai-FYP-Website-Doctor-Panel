import { CLINICAL_SECTIONS, REQUIRED_CLINICAL_FIELDS } from "@/features/clinical-data/constants/clinical-sections.constants";
import type { ClinicalDataDraftValues, ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import { isClinicalValuePresent } from "@/features/clinical-data/utils/calculate-form-progress";
import { CARDIUM_SCHEMA_VERSION } from "@/features/clinical-data/utils/cardium-clinical-snapshot";
import type { CardiumRawClinicalPayload } from "@/features/clinical-data/types/clinical-data.types";
import { normalizeHistorySelection } from "@/features/clinical-data/utils/history-selection.utils";

export const EMPTY_CLINICAL_DATA: ClinicalDataDraftValues = {};

const nullableNumber = (value: number | undefined): number | null => value ?? null;
const triState = (value: string | undefined): "YES" | "NO" | "NOT_RECORDED" => value === "yes" ? "YES" : value === "no" ? "NO" : "NOT_RECORDED";
const riskState = (value: string | undefined): "LOW" | "INTERMEDIATE" | "HIGH" | "NOT_RECORDED" => value === "low" || value === "intermediate" || value === "high" ? value.toUpperCase() as "LOW" | "INTERMEDIATE" | "HIGH" : "NOT_RECORDED";

export function toCardiumRawClinicalPayload(caseId: string, values: ClinicalDataDraftValues, savedAt?: string): CardiumRawClinicalPayload {
  return {
    schemaVersion: CARDIUM_SCHEMA_VERSION,
    caseId,
    maternal: { ageYears: nullableNumber(values.ageYears), bodyMassIndex: nullableNumber(values.bodyMassIndex) },
    pregnancy: { gestationalAgeWeeks: nullableNumber(values.gestationalAgeWeeks), gestationalWeekOfImaging: nullableNumber(values.gestationalWeekOfImaging), pregnancies: nullableNumber(values.pregnancies), vaginalBirths: nullableNumber(values.vaginalBirths), cesareanSections: nullableNumber(values.cesareanSections), miscarriages: nullableNumber(values.miscarriages), ectopicPregnancies: nullableNumber(values.ectopicPregnancies) },
    hemogram: { platelets: nullableNumber(values.platelets), hemoglobin: nullableNumber(values.hemoglobin), hematocrit: nullableNumber(values.hematocrit), whiteBloodCells: nullableNumber(values.whiteBloodCells), neutrophils: nullableNumber(values.neutrophils) },
    lifestyleAndScreening: { tobaccoUse: triState(values.tobaccoUse), alcoholUse: triState(values.alcoholUse), nutritionalDeficiencies: triState(values.nutritionalDeficiencies), physicalActivity: triState(values.physicalActivity), screeningProcedures: triState(values.screeningProcedures), chromosomalAbnormality: triState(values.chromosomalAbnormality) },
    risks: { thromboembolicRisk: riskState(values.thromboembolicRisk), psychosocialRisk: riskState(values.psychosocialRisk), depressionScreening: values.depressionScreening ?? null },
    histories: { hereditaryHistory: values.hereditaryHistory ?? [], pathologicalHistory: values.pathologicalHistory ?? [], pharmacologicalHistory: values.pharmacologicalHistory ?? [] },
    clinicalNotes: values.clinicalNotes ?? null,
    eligibility: { singletonPregnancyConfirmed: null, prenatalFetalCardiacExamConfirmed: null },
    savedAt,
  };
}

export function normalizeClinicalData(values: ClinicalDataDraftValues): ClinicalDataDraftValues {
  const normalized: ClinicalDataDraftValues = {};
  for (const [key, value] of Object.entries(values) as Array<[keyof ClinicalDataValues, ClinicalDataValues[keyof ClinicalDataValues]]>) {
    if (Array.isArray(value)) {
      const unique = normalizeHistorySelection(value.filter(Boolean));
      if (unique.length) Object.assign(normalized, { [key]: unique });
    } else if (typeof value === "string") {
      if (value.trim()) Object.assign(normalized, { [key]: value.trim() });
    } else if (typeof value === "number" && Number.isFinite(value)) {
      Object.assign(normalized, { [key]: value });
    }
  }
  return normalized;
}

const allFields = CLINICAL_SECTIONS.flatMap((section) => section.fields);
export const getClinicalFieldLabel = (key: keyof ClinicalDataValues): string => allFields.find((field) => field.key === key)?.label ?? String(key);
export const getMissingRequiredFields = (values: ClinicalDataDraftValues): Array<keyof ClinicalDataValues> => REQUIRED_CLINICAL_FIELDS.filter((field) => !isClinicalValuePresent(values[field.key])).map((field) => field.key);
export const getMissingRequiredFieldLabels = (values: ClinicalDataDraftValues): string[] => getMissingRequiredFields(values).map(getClinicalFieldLabel);
