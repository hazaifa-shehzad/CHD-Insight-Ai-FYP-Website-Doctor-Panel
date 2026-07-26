"use client";
import { useWatch, type UseFormReturn } from "react-hook-form";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionDefinition } from "@/features/clinical-data/types/clinical-field.types";
import { ClinicalField } from "@/features/clinical-data/components/clinical-field";
import { ClinicalFormSection } from "@/features/clinical-data/components/clinical-form-section";
import { getPregnancyHistoryInconsistency } from "@/features/clinical-data/utils/pregnancy-history-validation";

export function ClinicalSchemaSection({ section, form }: { section: ClinicalSectionDefinition; form: UseFormReturn<ClinicalDataValues> }) {
  const values = useWatch({ control: form.control });
  const pregnancyIssue = section.id === "pregnancy-history" ? getPregnancyHistoryInconsistency(values) : undefined;
  return <ClinicalFormSection id={section.id} title={section.title} description={section.description}><div className="grid gap-5 md:grid-cols-2">{section.fields.map((field) => <ClinicalField key={field.key} field={field} form={form} />)}</div>{pregnancyIssue ? <p role="alert" className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm font-medium text-amber-800 dark:text-amber-200">{pregnancyIssue} You can save a draft, but correct this before continuing.</p> : null}</ClinicalFormSection>;
}
