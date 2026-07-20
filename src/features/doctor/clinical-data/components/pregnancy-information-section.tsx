"use client";

import type { UseFormReturn } from "react-hook-form";
import { PREGNANCY_INFORMATION_FIELDS } from "@/features/clinical-data/constants/clinical-fields.constants";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

interface PregnancyInformationSectionProps {
  form: UseFormReturn<ClinicalDataValues>;
}

export function PregnancyInformationSection({
  form,
}: PregnancyInformationSectionProps) {
  return (
    <ClinicalFormSection
      id="pregnancy-information"
      title="Pregnancy information"
      description="Gestational timing, obstetric history, and conception details."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {PREGNANCY_INFORMATION_FIELDS.map((field) => (
          <ClinicalField key={field.name} field={field} form={form} />
        ))}
      </div>
    </ClinicalFormSection>
  );
}
