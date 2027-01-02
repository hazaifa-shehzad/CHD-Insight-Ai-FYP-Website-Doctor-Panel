import type {
  ClinicalFieldDefinition,
  ClinicalFieldOption,
} from "../types/clinical-field.types";
import type { ClinicalDataValues } from "../types/clinical-data.types";

// These are form responses accepted by ClinicalService._category. They have
// no automatic correspondence to the numeric source codes.
const yesNo: ClinicalFieldOption[] = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];
const risks: ClinicalFieldOption[] = ["low", "intermediate", "high"].map(
  (value) => ({
    label: value[0].toUpperCase() + value.slice(1),
    value,
  }),
);

// Structural allowlist from docs/contracts/CHD_Insight_AI_Frontend_to_CARDIUM_Mapping.csv.
// Validate the live Doctor schema against it before enabling edits.
function field(
  key: keyof ClinicalDataValues,
  rawDatasetKey: string,
  label: string,
  section: ClinicalFieldDefinition["section"],
  inputType: ClinicalFieldDefinition["inputType"],
  options: Partial<ClinicalFieldDefinition> = {},
) {
  return {
    key,
    rawDatasetKey,
    modelMappingKey: rawDatasetKey,
    label,
    section,
    inputType,
    integerOnly: inputType === "number",
    provisional: true,
    missingValueBehaviour: "not_recorded" as const,
    reportVisibility: "summary" as const,
    ...options,
  };
}

export const CLINICAL_FIELD_SCHEMA: readonly ClinicalFieldDefinition[] = [
  field(
    "ageYears",
    "age",
    "Maternal age",
    "maternal-information",
    "number-array",
    { requiredForCompletion: true, maximumItems: 10 },
  ),
  field(
    "bodyMassIndex",
    "body_mass_index",
    "Body mass index",
    "maternal-information",
    "number-array",
    { maximumItems: 10 },
  ),
  field(
    "gestationalAgeWeeks",
    "gestational_age",
    "Gestational age",
    "pregnancy-history",
    "number-array",
    { requiredForCompletion: true, maximumItems: 10 },
  ),
  field(
    "gestationalWeekOfImaging",
    "gestational_week_of_imaging",
    "Gestational week of imaging",
    "pregnancy-history",
    "number-array",
    { requiredForCompletion: true, maximumItems: 10 },
  ),
  field(
    "pregnancies",
    "pregnancies",
    "Pregnancies",
    "pregnancy-history",
    "number",
  ),
  field(
    "vaginalBirths",
    "vaginal_births",
    "Vaginal births",
    "pregnancy-history",
    "number",
  ),
  field(
    "cesareanSections",
    "cesarean_sections",
    "Cesarean sections",
    "pregnancy-history",
    "number",
  ),
  field(
    "miscarriages",
    "miscarriages",
    "Miscarriages",
    "pregnancy-history",
    "number",
  ),
  field(
    "ectopicPregnancies",
    "ectopic_pregnancies",
    "Ectopic pregnancies",
    "pregnancy-history",
    "number",
  ),
  field(
    "platelets",
    "platelets",
    "Platelets",
    "hemogram-results",
    "number-array",
    { maximumItems: 2 },
  ),
  field(
    "hemoglobin",
    "hemoglobin",
    "Hemoglobin",
    "hemogram-results",
    "number-array",
    { maximumItems: 2 },
  ),
  field(
    "hematocrit",
    "hematocrit",
    "Hematocrit",
    "hemogram-results",
    "number-array",
    { maximumItems: 2 },
  ),
  field(
    "whiteBloodCells",
    "white_blood_cells",
    "White blood cells",
    "hemogram-results",
    "number-array",
    { maximumItems: 2 },
  ),
  field(
    "neutrophils",
    "neutrophils",
    "Neutrophils",
    "hemogram-results",
    "number-array",
    { maximumItems: 10 },
  ),
  field(
    "tobaccoUse",
    "tobacco_use",
    "Tobacco use",
    "lifestyle-screening",
    "select",
    { sourceCodes: [0, 1], allowedOptions: yesNo },
  ),
  field(
    "alcoholUse",
    "alcohol_use",
    "Alcohol use",
    "lifestyle-screening",
    "select",
    { sourceCodes: [0, 1], allowedOptions: yesNo },
  ),
  field(
    "nutritionalDeficiencies",
    "nutritional_deficiencies",
    "Nutritional deficiencies",
    "lifestyle-screening",
    "select",
    { sourceCodes: [0, 1], allowedOptions: yesNo },
  ),
  field(
    "physicalActivity",
    "physical_activity",
    "Physical activity",
    "lifestyle-screening",
    "select",
    { sourceCodes: [0, 1, 3], allowedOptions: yesNo },
  ),
  field(
    "screeningProcedures",
    "screening_procedures",
    "Screening procedures",
    "lifestyle-screening",
    "select",
    { sourceCodes: [0, 1], allowedOptions: yesNo },
  ),
  field(
    "chromosomalAbnormality",
    "chromosomal_abnormality",
    "Chromosomal abnormality",
    "risks-screening",
    "select",
    { sourceCodes: [0, 1], allowedOptions: yesNo },
  ),
  field(
    "thromboembolicRisk",
    "thromboembolic_risk",
    "Thromboembolic risk",
    "risks-screening",
    "select",
    { sourceCodes: [0, 1, 2], allowedOptions: risks },
  ),
  field(
    "psychosocialRisk",
    "psychosocial_risk",
    "Psychosocial risk",
    "risks-screening",
    "select",
    { sourceCodes: [0, 1, 2], allowedOptions: risks },
  ),
  field(
    "depressionScreening",
    "depression_screening",
    "Depression screening",
    "risks-screening",
    "select",
    { sourceCodes: [0, 1, 2], allowedOptions: yesNo },
  ),
  field(
    "hereditaryHistory",
    "hereditary_history",
    "Hereditary history",
    "medical-histories",
    "multiselect",
    { maximumItems: 8 },
  ),
  field(
    "pathologicalHistory",
    "pathological_history",
    "Pathological history",
    "medical-histories",
    "multiselect",
    { maximumItems: 8 },
  ),
  field(
    "pharmacologicalHistory",
    "pharmacological_history",
    "Pharmacological history",
    "medical-histories",
    "multiselect",
    { maximumItems: 9 },
  ),
  {
    key: "clinicalNotes" as const,
    rawDatasetKey: "clinical_notes",
    label: "Optional clinical notes",
    description:
      "For documentation only. Omit names, contact details and direct patient identifiers.",
    section: "medical-histories" as const,
    inputType: "textarea" as const,
    missingValueBehaviour: "optional" as const,
    reportVisibility: "summary" as const,
    provisional: true,
    maxLength: 5000,
    rows: 4,
    placeholder: "Add anonymized context for clinical review.",
  },
].map((definition, displayOrder) => ({ ...definition, displayOrder }));

export const ELIGIBILITY_LABELS = {
  singletonPregnancyConfirmed: "Singleton pregnancy",
  prenatalFetalCardiacExamConfirmed: "Prenatal fetal cardiac examination",
} as const;
