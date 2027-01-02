import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

export type ClinicalSectionId =
  | "maternal-information"
  | "pregnancy-history"
  | "hemogram-results"
  | "lifestyle-screening"
  | "risks-screening"
  | "medical-histories";

export type ClinicalInputType =
  "number" | "number-array" | "select" | "multiselect" | "textarea";

export interface ClinicalFieldOption {
  label: string;
  value: string | number;
}

export interface ClinicalFieldDefinition {
  key: keyof ClinicalDataValues;
  rawDatasetKey: string;
  label: string;
  description?: string;
  section: ClinicalSectionId;
  inputType: ClinicalInputType;
  unit?: string;
  requiredForCompletion?: boolean;
  allowedOptions?: readonly ClinicalFieldOption[];
  maximumItems?: number;
  sourceCodes?: readonly number[];
  integerOnly?: boolean;
  missingValueBehaviour: "optional" | "not_recorded";
  modelMappingKey?: string;
  reportVisibility: "summary" | "hidden";
  provisional: boolean;
  displayOrder: number;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}

export interface ClinicalSectionDefinition {
  id: ClinicalSectionId;
  title: string;
  description: string;
  fields: readonly ClinicalFieldDefinition[];
}
