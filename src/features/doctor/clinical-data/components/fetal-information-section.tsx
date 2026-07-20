"use client";

import type { UseFormReturn } from "react-hook-form";
import { FETAL_INFORMATION_FIELDS } from "@/features/clinical-data/constants/clinical-fields.constants";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

interface FetalInformationSectionProps {
  form: UseFormReturn<ClinicalDataValues>;
}

export function FetalInformationSection({
  form,
}: FetalInformationSectionProps) {
  return (
    <ClinicalFormSection
      id="fetal-information"
      title="Fetal information"
      description="Current fetal observations recorded during the examination."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {FETAL_INFORMATION_FIELDS.map((field) => (
          <ClinicalField key={field.name} field={field} form={form} />
        ))}
      </div>
    </ClinicalFormSection>
  );
}
