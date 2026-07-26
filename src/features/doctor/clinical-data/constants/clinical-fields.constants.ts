import type { ClinicalFieldDefinition, ClinicalFieldOption } from "@/features/clinical-data/types/clinical-field.types";

// Temporary CARDIUM-aligned schema. The repository does not currently contain
// preprocessing_config.json, feature columns, raw CARDIUM JSON, or inference
// contracts; replace this isolated mapping when those resources are supplied.
const YES_NO_UNKNOWN: readonly ClinicalFieldOption[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
  { label: "Not recorded", value: "not_recorded" },
];
const USE_OPTIONS: readonly ClinicalFieldOption[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
  { label: "Not recorded", value: "not_recorded" },
];
/** Provisional, backend-replaceable controlled vocabulary. */
export const HEREDITARY_HISTORY_OPTIONS: readonly ClinicalFieldOption[] = [
  { label: "None recorded", value: "none_recorded" },
  { label: "Family history of congenital heart disease", value: "family_chd" },
  { label: "Family history of cardiovascular disease", value: "family_cardiovascular_disease" },
  { label: "Hereditary disorder", value: "hereditary_disorder" },
  { label: "Other hereditary history", value: "other_hereditary_history" },
];
export const PATHOLOGICAL_HISTORY_OPTIONS: readonly ClinicalFieldOption[] = [
  { label: "None recorded", value: "none_recorded" },
  { label: "Diabetes", value: "diabetes" },
  { label: "Hypertension", value: "hypertension" },
  { label: "Cardiovascular disease", value: "cardiovascular_disease" },
  { label: "Maternal infection", value: "maternal_infection" },
  { label: "Other maternal condition", value: "other_maternal_condition" },
];
export const PHARMACOLOGICAL_HISTORY_OPTIONS: readonly ClinicalFieldOption[] = [
  { label: "None recorded", value: "none_recorded" },
  { label: "Antihypertensive medication", value: "antihypertensive_medication" },
  { label: "Antidiabetic medication", value: "antidiabetic_medication" },
  { label: "Anticoagulant medication", value: "anticoagulant_medication" },
  { label: "Other relevant medication", value: "other_relevant_medication" },
];
const RISK_OPTIONS: readonly ClinicalFieldOption[] = [
  { label: "Low", value: "low" },
  { label: "Intermediate", value: "intermediate" },
  { label: "High", value: "high" },
  { label: "Not recorded", value: "not_recorded" },
];

/** Replaceable eligibility policy; the backend remains authoritative. */
export const MATERNAL_AGE_ELIGIBILITY = { minimum: 14, maximum: 55, provisional: true } as const;

const numberField = (field: Omit<ClinicalFieldDefinition, "inputType" | "missingValueBehaviour" | "reportVisibility" | "provisional">): ClinicalFieldDefinition => ({
  ...field,
  inputType: "number",
  missingValueBehaviour: "optional",
  reportVisibility: "summary",
  provisional: true,
});
const selectField = (field: Omit<ClinicalFieldDefinition, "inputType" | "missingValueBehaviour" | "reportVisibility" | "provisional">): ClinicalFieldDefinition => ({
  ...field,
  inputType: "select",
  missingValueBehaviour: "not_recorded",
  reportVisibility: "summary",
  provisional: true,
});
const multiField = (field: Omit<ClinicalFieldDefinition, "inputType" | "missingValueBehaviour" | "reportVisibility" | "provisional">): ClinicalFieldDefinition => ({
  ...field,
  inputType: "multiselect",
  missingValueBehaviour: "not_recorded",
  reportVisibility: "summary",
  provisional: true,
});

export const CLINICAL_FIELD_SCHEMA: readonly ClinicalFieldDefinition[] = [
  numberField({ key: "ageYears", rawDatasetKey: "maternal_age", label: "Maternal age", description: "Age at the time of this pregnancy.", section: "maternal-information", unit: "years", requiredForAnalysis: true, minimum: MATERNAL_AGE_ELIGIBILITY.minimum, maximum: MATERNAL_AGE_ELIGIBILITY.maximum, step: 1, modelMappingKey: "age_years", displayOrder: 1, placeholder: "e.g. 29" }),
  numberField({ key: "bodyMassIndex", rawDatasetKey: "body_mass_index", label: "Body mass index", section: "maternal-information", unit: "kg/m²", minimum: 10, maximum: 80, step: 0.1, modelMappingKey: "body_mass_index", displayOrder: 2, placeholder: "e.g. 24.5" }),
  numberField({ key: "gestationalAgeWeeks", rawDatasetKey: "gestational_age", label: "Gestational age", section: "pregnancy-history", unit: "weeks", requiredForAnalysis: true, minimum: 10, maximum: 42, step: 1, modelMappingKey: "gestational_age", displayOrder: 3, placeholder: "e.g. 22" }),
  numberField({ key: "gestationalWeekOfImaging", rawDatasetKey: "gestational_week_of_imaging", label: "Gestational week of imaging", section: "pregnancy-history", unit: "weeks", requiredForAnalysis: true, minimum: 10, maximum: 42, step: 1, modelMappingKey: "gestational_week_of_imaging", displayOrder: 4, placeholder: "e.g. 22" }),
  numberField({ key: "pregnancies", rawDatasetKey: "pregnancies", label: "Pregnancies", section: "pregnancy-history", minimum: 0, maximum: 20, step: 1, integerOnly: true, modelMappingKey: "pregnancies", displayOrder: 5, placeholder: "e.g. 2" }),
  numberField({ key: "vaginalBirths", rawDatasetKey: "vaginal_births", label: "Vaginal births", section: "pregnancy-history", minimum: 0, maximum: 20, step: 1, integerOnly: true, modelMappingKey: "vaginal_births", displayOrder: 6, placeholder: "e.g. 1" }),
  numberField({ key: "cesareanSections", rawDatasetKey: "cesarean_sections", label: "Cesarean sections", section: "pregnancy-history", minimum: 0, maximum: 20, step: 1, integerOnly: true, modelMappingKey: "cesarean_sections", displayOrder: 7, placeholder: "e.g. 0" }),
  numberField({ key: "miscarriages", rawDatasetKey: "miscarriages", label: "Miscarriages", section: "pregnancy-history", minimum: 0, maximum: 20, step: 1, integerOnly: true, modelMappingKey: "miscarriages", displayOrder: 8, placeholder: "e.g. 0" }),
  numberField({ key: "ectopicPregnancies", rawDatasetKey: "ectopic_pregnancies", label: "Ectopic pregnancies", section: "pregnancy-history", minimum: 0, maximum: 20, step: 1, integerOnly: true, modelMappingKey: "ectopic_pregnancies", displayOrder: 9, placeholder: "e.g. 0" }),
  numberField({ key: "platelets", rawDatasetKey: "platelets", label: "Platelets", section: "hemogram-results", unit: "×10⁹/L", minimum: 0, maximum: 1000, step: 1, modelMappingKey: "platelets", displayOrder: 10, placeholder: "e.g. 250" }),
  numberField({ key: "hemoglobin", rawDatasetKey: "hemoglobin", label: "Hemoglobin", section: "hemogram-results", unit: "g/dL", minimum: 0, maximum: 30, step: 0.1, modelMappingKey: "hemoglobin", displayOrder: 11, placeholder: "e.g. 12.4" }),
  numberField({ key: "hematocrit", rawDatasetKey: "hematocrit", label: "Hematocrit", section: "hemogram-results", unit: "%", minimum: 0, maximum: 100, step: 0.1, modelMappingKey: "hematocrit", displayOrder: 12, placeholder: "e.g. 38" }),
  numberField({ key: "whiteBloodCells", rawDatasetKey: "white_blood_cells", label: "White blood cells", section: "hemogram-results", unit: "×10⁹/L", minimum: 0, maximum: 200, step: 0.1, modelMappingKey: "white_blood_cells", displayOrder: 13, placeholder: "e.g. 8.5" }),
  numberField({ key: "neutrophils", rawDatasetKey: "neutrophils", label: "Neutrophils", section: "hemogram-results", unit: "%", minimum: 0, maximum: 100, step: 0.1, modelMappingKey: "neutrophils", displayOrder: 14, placeholder: "e.g. 62" }),
  selectField({ key: "tobaccoUse", rawDatasetKey: "tobacco_use", label: "Tobacco use", section: "lifestyle-screening", allowedOptions: USE_OPTIONS, modelMappingKey: "tobacco_use", displayOrder: 15 }),
  selectField({ key: "alcoholUse", rawDatasetKey: "alcohol_use", label: "Alcohol use", section: "lifestyle-screening", allowedOptions: USE_OPTIONS, modelMappingKey: "alcohol_use", displayOrder: 16 }),
  selectField({ key: "nutritionalDeficiencies", rawDatasetKey: "nutritional_deficiencies", label: "Nutritional deficiencies", section: "lifestyle-screening", allowedOptions: YES_NO_UNKNOWN, modelMappingKey: "nutritional_deficiencies", displayOrder: 17 }),
  selectField({ key: "physicalActivity", rawDatasetKey: "physical_activity", label: "Physical activity", section: "lifestyle-screening", allowedOptions: USE_OPTIONS, modelMappingKey: "physical_activity", displayOrder: 18 }),
  selectField({ key: "screeningProcedures", rawDatasetKey: "screening_procedures", label: "Screening procedures", section: "lifestyle-screening", allowedOptions: USE_OPTIONS, modelMappingKey: "screening_procedures", displayOrder: 19 }),
  selectField({ key: "chromosomalAbnormality", rawDatasetKey: "chromosomal_abnormality", label: "Chromosomal abnormality", section: "risks-screening", allowedOptions: YES_NO_UNKNOWN, modelMappingKey: "chromosomal_abnormality", displayOrder: 20 }),
  selectField({ key: "thromboembolicRisk", rawDatasetKey: "thromboembolic_risk", label: "Thromboembolic risk", section: "risks-screening", allowedOptions: RISK_OPTIONS, modelMappingKey: "thromboembolic_risk", displayOrder: 21 }),
  selectField({ key: "psychosocialRisk", rawDatasetKey: "psychosocial_risk", label: "Psychosocial risk", section: "risks-screening", allowedOptions: RISK_OPTIONS, modelMappingKey: "psychosocial_risk", displayOrder: 22 }),
  selectField({ key: "depressionScreening", rawDatasetKey: "depression_screening", label: "Depression screening", section: "risks-screening", allowedOptions: YES_NO_UNKNOWN, modelMappingKey: "depression_screening", displayOrder: 23 }),
  multiField({ key: "hereditaryHistory", rawDatasetKey: "hereditary_history", label: "Hereditary history", section: "medical-histories", allowedOptions: HEREDITARY_HISTORY_OPTIONS, modelMappingKey: "hereditary_history", displayOrder: 24 }),
  multiField({ key: "pathologicalHistory", rawDatasetKey: "pathological_history", label: "Pathological history", section: "medical-histories", allowedOptions: PATHOLOGICAL_HISTORY_OPTIONS, modelMappingKey: "pathological_history", displayOrder: 25 }),
  multiField({ key: "pharmacologicalHistory", rawDatasetKey: "pharmacological_history", label: "Pharmacological history", section: "medical-histories", allowedOptions: PHARMACOLOGICAL_HISTORY_OPTIONS, modelMappingKey: "pharmacological_history", displayOrder: 26 }),
  { key: "clinicalNotes", rawDatasetKey: "clinical_notes", label: "Optional clinical notes", description: "Stored for clinical review and reporting; not sent to the model. Do not enter names, contact details, or direct patient identifiers.", section: "medical-histories", inputType: "textarea", missingValueBehaviour: "optional", reportVisibility: "summary", provisional: true, displayOrder: 27, maxLength: 1000, rows: 4, placeholder: "Add anonymized context for clinical review." },
] as const satisfies readonly ClinicalFieldDefinition[];
