export type ClinicalRecordStatus = "draft" | "complete";
export type Measurement = number | (number | null)[];

export type ClinicalDataValues = {
  ageYears?: Measurement | null;
  bodyMassIndex?: Measurement | null;
  gestationalAgeWeeks?: Measurement | null;
  gestationalWeekOfImaging?: Measurement | null;
  platelets?: Measurement | null;
  hemoglobin?: Measurement | null;
  hematocrit?: Measurement | null;
  whiteBloodCells?: Measurement | null;
  neutrophils?: Measurement | null;
  pregnancies?: number | null;
  vaginalBirths?: number | null;
  cesareanSections?: number | null;
  miscarriages?: number | null;
  ectopicPregnancies?: number | null;
  tobaccoUse?: number | string | null;
  alcoholUse?: number | string | null;
  nutritionalDeficiencies?: number | string | null;
  physicalActivity?: number | string | null;
  screeningProcedures?: number | string | null;
  chromosomalAbnormality?: number | string | null;
  thromboembolicRisk?: number | string | null;
  psychosocialRisk?: number | string | null;
  depressionScreening?: number | string | null;
  hereditaryHistory?: string[] | null;
  pathologicalHistory?: string[] | null;
  pharmacologicalHistory?: string[] | null;
  clinicalNotes?: string | null;
};

export type ClinicalDataDraftValues = ClinicalDataValues;

export interface ClinicalEligibility {
  singletonPregnancyConfirmed: boolean | null;
  prenatalFetalCardiacExamConfirmed: boolean | null;
}

export interface ClinicalDataRecord {
  id: string;
  caseId: string;
  values: ClinicalDataValues;
  eligibility: ClinicalEligibility;
  status: ClinicalRecordStatus;
  completionPercentage: number;
  modelFieldCoveragePercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface SaveClinicalDataPayload {
  values: ClinicalDataValues;
  mode: ClinicalRecordStatus;
  eligibility?: Partial<ClinicalEligibility>;
}

export interface ClinicalDataResponse {
  data: ClinicalDataRecord | null;
}
export interface SaveClinicalDataResponse {
  data: ClinicalDataRecord;
  message: string;
}
