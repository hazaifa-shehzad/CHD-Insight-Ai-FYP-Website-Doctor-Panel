"use client";

import type { UseFormReturn } from "react-hook-form";
import { MEDICAL_HISTORY_FIELDS } from "@/features/clinical-data/constants/clinical-fields.constants";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

interface MedicalHistorySectionProps {
  form: UseFormReturn<ClinicalDataValues>;
}

export function MedicalHistorySection({ form }: MedicalHistorySectionProps) {
  return (
    <ClinicalFormSection
      id="medical-history"
      title="Medical history"
      description="Relevant CHD history, medication, infection, and anonymized notes."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {MEDICAL_HISTORY_FIELDS.map((field) => (
          <div
            key={field.name}
            className={field.type === "textarea" ? "md:col-span-2" : undefined}
          >
            <ClinicalField field={field} form={form} />
          </div>
        ))}
      </div>
    </ClinicalFormSection>
  );
}
