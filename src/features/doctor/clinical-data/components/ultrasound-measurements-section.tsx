"use client";

import type { UseFormReturn } from "react-hook-form";
import { ULTRASOUND_MEASUREMENT_FIELDS } from "@/features/clinical-data/constants/clinical-fields.constants";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";

interface UltrasoundMeasurementsSectionProps {
  form: UseFormReturn<ClinicalDataValues>;
}

export function UltrasoundMeasurementsSection({
  form,
}: UltrasoundMeasurementsSectionProps) {
  return (
    <ClinicalFormSection
      id="ultrasound-measurements"
      title="Ultrasound measurements"
      description="Standard biometric and cardiac measurements from the prenatal study."
    >
      <div className="grid gap-5 md:grid-cols-2">
        {ULTRASOUND_MEASUREMENT_FIELDS.map((field) => (
          <ClinicalField key={field.name} field={field} form={form} />
        ))}
      </div>
    </ClinicalFormSection>
  );
}
