export type ClinicalRecordStatus = "draft" | "complete";

export type BloodGroup =
  "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-" | "unknown";

export type YesNoUnknown = "yes" | "no" | "unknown";
export type SmokingStatus = "never" | "former" | "current" | "unknown";
export type ConceptionMethod =
  "spontaneous" | "ivf" | "iui" | "other" | "unknown";
export type FetalSex = "female" | "male" | "undetermined";
export type FetalPresentation =
  "cephalic" | "breech" | "transverse" | "other" | "unknown";
export type PlacentaPosition =
  "anterior" | "posterior" | "fundal" | "lateral" | "low_lying" | "unknown";
export type AmnioticFluidStatus =
  "normal" | "oligohydramnios" | "polyhydramnios" | "unknown";

export interface ClinicalDataValues {
  maternalAge: number;
  maternalHeightCm?: number;
  maternalWeightKg?: number;
  bloodGroup?: BloodGroup;
  smokingStatus?: SmokingStatus;
  pregestationalDiabetes?: YesNoUnknown;
  gestationalDiabetes?: YesNoUnknown;
  chronicHypertension?: YesNoUnknown;
  gestationalAgeWeeks: number;
  gestationalAgeDays?: number;
  gravidity: number;
  parity: number;
  previousPregnancyLosses?: number;
  conceptionMethod?: ConceptionMethod;
  multiplePregnancy?: YesNoUnknown;
  fetalSex?: FetalSex;
  fetalHeartRateBpm: number;
  estimatedFetalWeightG?: number;
  fetalPresentation?: FetalPresentation;
  placentaPosition?: PlacentaPosition;
  amnioticFluidStatus?: AmnioticFluidStatus;
  biparietalDiameterMm: number;
  headCircumferenceMm: number;
  abdominalCircumferenceMm: number;
  femurLengthMm: number;
  nuchalTranslucencyMm?: number;
  cardiacAxisDegrees?: number;
  familyHistoryChd?: YesNoUnknown;
  previousChildChd?: YesNoUnknown;
  maternalMedication?: string;
  maternalInfection?: string;
  clinicalNotes?: string;
}

export type ClinicalDataDraftValues = Partial<ClinicalDataValues>;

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

export interface ClinicalDataResponse {
  data: ClinicalDataRecord | null;
}

export interface SaveClinicalDataResponse {
  data: ClinicalDataRecord;
  message: string;
}
