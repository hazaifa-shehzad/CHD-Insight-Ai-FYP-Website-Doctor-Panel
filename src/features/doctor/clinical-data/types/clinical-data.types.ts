export type ClinicalRecordStatus = "draft" | "complete";
export type ClinicalMissingValueBehaviour = "optional" | "not_recorded";

export type ClinicalDataValues = {
  ageYears?: number;
  bodyMassIndex?: number;
  gestationalAgeWeeks?: number;
  gestationalWeekOfImaging?: number;
  pregnancies?: number;
  vaginalBirths?: number;
  cesareanSections?: number;
  miscarriages?: number;
  ectopicPregnancies?: number;
  platelets?: number;
  hemoglobin?: number;
  hematocrit?: number;
  whiteBloodCells?: number;
  neutrophils?: number;
  tobaccoUse?: string;
  alcoholUse?: string;
  nutritionalDeficiencies?: string;
  physicalActivity?: string;
  screeningProcedures?: string;
  chromosomalAbnormality?: string;
  thromboembolicRisk?: string;
  psychosocialRisk?: string;
  depressionScreening?: string;
  hereditaryHistory?: string[];
  pathologicalHistory?: string[];
  pharmacologicalHistory?: string[];
  clinicalNotes?: string;
};

export type ClinicalDataDraftValues = Partial<ClinicalDataValues>;

export interface CardiumRawClinicalPayload {
  schemaVersion: "cardium-26-v0-provisional";
  caseId: string;
  maternal: { ageYears: number | null; bodyMassIndex: number | null };
  pregnancy: { gestationalAgeWeeks: number | null; gestationalWeekOfImaging: number | null; pregnancies: number | null; vaginalBirths: number | null; cesareanSections: number | null; miscarriages: number | null; ectopicPregnancies: number | null };
  hemogram: { platelets: number | null; hemoglobin: number | null; hematocrit: number | null; whiteBloodCells: number | null; neutrophils: number | null };
  lifestyleAndScreening: { tobaccoUse: "YES" | "NO" | "NOT_RECORDED"; alcoholUse: "YES" | "NO" | "NOT_RECORDED"; nutritionalDeficiencies: "YES" | "NO" | "NOT_RECORDED"; physicalActivity: "YES" | "NO" | "NOT_RECORDED"; screeningProcedures: "YES" | "NO" | "NOT_RECORDED"; chromosomalAbnormality: "YES" | "NO" | "NOT_RECORDED" };
  risks: { thromboembolicRisk: "LOW" | "INTERMEDIATE" | "HIGH" | "NOT_RECORDED"; psychosocialRisk: "LOW" | "INTERMEDIATE" | "HIGH" | "NOT_RECORDED"; depressionScreening: string | null };
  histories: { hereditaryHistory: string[]; pathologicalHistory: string[]; pharmacologicalHistory: string[] };
  clinicalNotes?: string | null;
  eligibility: { singletonPregnancyConfirmed: boolean | null; prenatalFetalCardiacExamConfirmed: boolean | null };
  savedAt?: string;
}

export interface ClinicalDataRecord {
  id: string;
  caseId: string;
  values: ClinicalDataDraftValues;
  status: ClinicalRecordStatus;
  completionPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export type SaveClinicalDataPayload =
  | { values: ClinicalDataDraftValues; mode: "draft" }
  | { values: ClinicalDataValues; mode: "complete" };

export interface ClinicalDataResponse { data: ClinicalDataRecord | null; }
export interface SaveClinicalDataResponse { data: ClinicalDataRecord; message: string; }
