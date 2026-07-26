/** Single source of truth for the provisional CARDIUM raw clinical fields. */
export {
  CLINICAL_FIELD_SCHEMA,
} from "@/features/clinical-data/constants/clinical-fields.constants";

export interface ClinicalHistoryOption {
  key: string;
  label: string;
  category: "HEREDITARY" | "PATHOLOGICAL" | "PHARMACOLOGICAL";
  active: boolean;
}

/** Replaceable demonstration vocabulary until the backend supplies categories. */
export const DEMONSTRATION_HISTORY_OPTIONS: readonly ClinicalHistoryOption[] = [
  { key: "none_recorded", label: "None recorded", category: "HEREDITARY", active: true },
  { key: "diabetes", label: "Diabetes", category: "PATHOLOGICAL", active: true },
  { key: "hypertension", label: "Hypertension", category: "PATHOLOGICAL", active: true },
  { key: "cardiovascular_disease", label: "Cardiovascular disease", category: "HEREDITARY", active: true },
  { key: "congenital_heart_disease", label: "Congenital heart disease", category: "HEREDITARY", active: true },
  { key: "other", label: "Other", category: "PHARMACOLOGICAL", active: true },
];
