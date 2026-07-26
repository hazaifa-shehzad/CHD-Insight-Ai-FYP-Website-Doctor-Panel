import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalSectionDefinition } from "@/features/clinical-data/types/clinical-field.types";

const SECTION_META = [
  ["maternal-information", "Maternal information", "Maternal characteristics used by the approved clinical input schema."],
  ["pregnancy-history", "Pregnancy and gynecological history", "Pregnancy history and timing relevant to the examination."],
  ["hemogram-results", "Hemogram results", "Available blood-count values from the source record."],
  ["lifestyle-screening", "Lifestyle and screening", "Controlled lifestyle and screening values."],
  ["risks-screening", "Risks and screening", "Controlled risk and screening values."],
  ["medical-histories", "Medical histories", "Select controlled history categories; clinical notes are for review only."],
] as const;

export const CLINICAL_SECTIONS: readonly ClinicalSectionDefinition[] = SECTION_META.map(([id, title, description]) => ({
  id,
  title,
  description,
  fields: CLINICAL_FIELD_SCHEMA.filter((field) => field.section === id).sort((a, b) => a.displayOrder - b.displayOrder),
}));

export const REQUIRED_CLINICAL_FIELDS = CLINICAL_FIELD_SCHEMA.filter((field) => field.requiredForAnalysis);
