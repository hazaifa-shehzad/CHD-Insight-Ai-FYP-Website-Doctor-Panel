"use client";

import type { UseFormReturn } from "react-hook-form";
import { MATERNAL_INFORMATION_FIELDS } from "@/features/clinical-data/constants/clinical-fields.constants";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

interface MaternalInformationSectionProps {
  form: UseFormReturn<ClinicalDataValues>;
}

export function MaternalInformationSection({
  form,
}: MaternalInformationSectionProps) {
  return (
    <ClinicalFormSection
      id="maternal-information"
      title="Maternal information"
      description="Core maternal characteristics and relevant pregnancy risk factors."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {MATERNAL_INFORMATION_FIELDS.map((field) => (
          <ClinicalField key={field.name} field={field} form={form} />
        ))}
      </div>
    </ClinicalFormSection>
  );
}
