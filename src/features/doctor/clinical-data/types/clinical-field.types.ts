import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

export type ClinicalSectionId =
  | "maternal-information"
  | "pregnancy-information"
  | "fetal-information"
  | "ultrasound-measurements"
  | "medical-history";

export interface ClinicalFieldOption {
  label: string;
  value: string;
}

interface ClinicalFieldBase {
  name: keyof ClinicalDataValues;
  label: string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
}

export interface ClinicalNumberField extends ClinicalFieldBase {
  type: "number";
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export interface ClinicalSelectField extends ClinicalFieldBase {
  type: "select";
  options: readonly ClinicalFieldOption[];
}

export interface ClinicalTextareaField extends ClinicalFieldBase {
  type: "textarea";
  rows?: number;
  maxLength?: number;
}

export type ClinicalFieldDefinition =
  ClinicalNumberField | ClinicalSelectField | ClinicalTextareaField;

export interface ClinicalSectionDefinition {
  id: ClinicalSectionId;
  title: string;
  description: string;
  fields: readonly ClinicalFieldDefinition[];
}
