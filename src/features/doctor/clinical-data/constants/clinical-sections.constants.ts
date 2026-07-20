import {
  FETAL_INFORMATION_FIELDS,
  MATERNAL_INFORMATION_FIELDS,
  MEDICAL_HISTORY_FIELDS,
  PREGNANCY_INFORMATION_FIELDS,
  ULTRASOUND_MEASUREMENT_FIELDS,
} from "@/features/clinical-data/constants/clinical-fields.constants";
import type { ClinicalSectionDefinition } from "@/features/clinical-data/types/clinical-field.types";

export const CLINICAL_SECTIONS: readonly ClinicalSectionDefinition[] = [
  {
    id: "maternal-information",
    title: "Maternal information",
    description:
      "Core maternal characteristics and relevant pregnancy risk factors.",
    fields: MATERNAL_INFORMATION_FIELDS,
  },
  {
    id: "pregnancy-information",
    title: "Pregnancy information",
    description:
      "Gestational timing, obstetric history, and conception details.",
    fields: PREGNANCY_INFORMATION_FIELDS,
  },
  {
    id: "fetal-information",
    title: "Fetal information",
    description: "Current fetal observations recorded during the examination.",
    fields: FETAL_INFORMATION_FIELDS,
  },
  {
    id: "ultrasound-measurements",
    title: "Ultrasound measurements",
    description:
      "Standard biometric and cardiac measurements from the prenatal study.",
    fields: ULTRASOUND_MEASUREMENT_FIELDS,
  },
  {
    id: "medical-history",
    title: "Medical history",
    description:
      "Relevant CHD history, medication, infection, and anonymized notes.",
    fields: MEDICAL_HISTORY_FIELDS,
  },
];

export const REQUIRED_CLINICAL_FIELDS = CLINICAL_SECTIONS.flatMap((section) =>
  section.fields.filter((field) => field.required).map((field) => field.name),
);
