import { CLINICAL_FIELD_SCHEMA } from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalSectionDefinition } from "@/features/clinical-data/types/clinical-field.types";

const SECTION_META = [
  [
    "maternal-information",
    "Maternal information",
    "Basic details about the mother.",
  ],
  [
    "pregnancy-history",
    "Pregnancy and gynecological history",
    "How far the pregnancy is, and any earlier pregnancies.",
  ],
  [
    "hemogram-results",
    "Hemogram results",
    "Blood count values, if a test result is available.",
  ],
  [
    "lifestyle-screening",
    "Lifestyle and screening",
    "Choose an answer where it is known.",
  ],
  [
    "risks-screening",
    "Risks and screening",
    "Choose an answer where it is known.",
  ],
  ["medical-histories", "Medical histories", "Choose all that apply."],
] as const;

export const CLINICAL_SECTIONS: readonly ClinicalSectionDefinition[] =
  SECTION_META.map(([id, title, description]) => ({
    id,
    title,
    description,
    fields: CLINICAL_FIELD_SCHEMA.filter((field) => field.section === id).sort(
      (a, b) => a.displayOrder - b.displayOrder,
    ),
  }));

export const REQUIRED_CLINICAL_FIELDS = CLINICAL_FIELD_SCHEMA.filter(
  (field) => field.requiredForCompletion,
);
