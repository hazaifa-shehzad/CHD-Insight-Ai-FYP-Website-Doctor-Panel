"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Path } from "react-hook-form";
import { toast } from "sonner";
import { LuArrowRight, LuLoaderCircle } from "react-icons/lu";
import { ClinicalDataSummary } from "@/features/clinical-data/components/clinical-data-summary";
import { ClinicalFormNavigation } from "@/features/clinical-data/components/clinical-form-navigation";
import { FetalInformationSection } from "@/features/clinical-data/components/fetal-information-section";
import { MaternalInformationSection } from "@/features/clinical-data/components/maternal-information-section";
import { MedicalHistorySection } from "@/features/clinical-data/components/medical-history-section";
import { MissingFieldsAlert } from "@/features/clinical-data/components/missing-fields-alert";
import { PregnancyInformationSection } from "@/features/clinical-data/components/pregnancy-information-section";
import { SaveClinicalDraftButton } from "@/features/clinical-data/components/save-clinical-draft-button";
import { UltrasoundMeasurementsSection } from "@/features/clinical-data/components/ultrasound-measurements-section";
import { useClinicalFormProgress } from "@/features/clinical-data/hooks/use-clinical-form-progress";
import { useSaveClinicalData } from "@/features/clinical-data/hooks/use-save-clinical-data";
import {
  clinicalDataSchema,
  clinicalDraftSchema,
} from "@/features/clinical-data/schemas/clinical-data.schema";
import type {
  ClinicalDataDraftValues,
  ClinicalDataValues,
} from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";
import { normalizeClinicalData } from "@/features/clinical-data/utils/clinical-form.utils";

interface ClinicalDataFormProps {
  caseId: string;
  initialValues?: ClinicalDataDraftValues;
  lastSavedAt?: string;
  onCompleted?: () => void;
}

export function ClinicalDataForm({
  caseId,
  initialValues = {},
  lastSavedAt,
  onCompleted,
}: ClinicalDataFormProps) {
  const [activeSection, setActiveSection] = useState<ClinicalSectionId>(
    "maternal-information",
  );
  const form = useForm<ClinicalDataValues>({
    resolver: zodResolver(clinicalDataSchema),
    defaultValues: initialValues,
    mode: "onBlur",
    reValidateMode: "onChange",
  });
  const { progress, sectionProgress, missingFieldLabels } =
    useClinicalFormProgress(form.control);
  const saveMutation = useSaveClinicalData(caseId, {
    onSuccess: (mode) => {
      form.reset(form.getValues());
      if (mode === "complete") {
        onCompleted?.();
      }
    },
  });

  const navigateToSection = (sectionId: ClinicalSectionId) => {
    setActiveSection(sectionId);
    document
      .getElementById(sectionId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const saveDraft = () => {
    form.clearErrors();
    const normalizedValues = normalizeClinicalData(form.getValues());
    const result = clinicalDraftSchema.safeParse(normalizedValues);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];
        if (typeof fieldName === "string") {
          form.setError(fieldName as Path<ClinicalDataValues>, {
            type: "validate",
            message: issue.message,
          });
        }
      });
      toast.error("Correct the highlighted values before saving this draft.");
      return;
    }

    saveMutation.mutate({ values: result.data, mode: "draft" });
  };

  const submitComplete = form.handleSubmit(
    (values) => {
      saveMutation.mutate({
        values: normalizeClinicalData(values),
        mode: "complete",
      });
    },
    (errors) => {
      const firstInvalidField = Object.keys(errors)[0];
      const element = firstInvalidField
        ? document.getElementById(`clinical-${firstInvalidField}`)
        : null;
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus();
      toast.error("Complete the required clinical fields before continuing.");
    },
  );

  return (
    <form onSubmit={submitComplete} noValidate className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)_17rem]">
        <div className="lg:sticky lg:top-20">
          <ClinicalFormNavigation
            activeSection={activeSection}
            sectionProgress={sectionProgress}
            onSectionChange={navigateToSection}
          />
        </div>

        <div className="min-w-0 space-y-6">
          <MissingFieldsAlert missingFieldLabels={missingFieldLabels} />
          <MaternalInformationSection form={form} />
          <PregnancyInformationSection form={form} />
          <FetalInformationSection form={form} />
          <UltrasoundMeasurementsSection form={form} />
          <MedicalHistorySection form={form} />
        </div>

        <div className="lg:sticky lg:top-20">
          <ClinicalDataSummary
            progress={progress}
            sectionProgress={sectionProgress}
            lastSavedAt={lastSavedAt}
          />
        </div>
      </div>

      <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/85 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-5 text-muted-foreground">
          Drafts may be incomplete. Completing the record validates all required
          model inputs.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SaveClinicalDraftButton
            isSaving={
              saveMutation.isPending && saveMutation.variables?.mode === "draft"
            }
            disabled={!form.formState.isDirty || saveMutation.isPending}
            onSave={saveDraft}
          />
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveMutation.isPending &&
            saveMutation.variables?.mode === "complete" ? (
              <LuLoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : (
              <LuArrowRight className="size-4" aria-hidden="true" />
            )}
            {saveMutation.isPending &&
            saveMutation.variables?.mode === "complete"
              ? "Saving…"
              : "Complete clinical data"}
          </button>
        </div>
      </div>
    </form>
  );
}
