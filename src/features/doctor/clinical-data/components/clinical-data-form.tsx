"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type Path } from "react-hook-form";
import { toast } from "sonner";
import {
  LuArrowLeft,
  LuArrowRight,
  LuDatabase,
  LuLoaderCircle,
  LuLock,
} from "react-icons/lu";
import { ClinicalDataSummary } from "@/features/clinical-data/components/clinical-data-summary";
import { ClinicalFormNavigation } from "@/features/clinical-data/components/clinical-form-navigation";
import { ClinicalSchemaSection } from "@/features/clinical-data/components/clinical-schema-section";
import { MissingFieldsAlert } from "@/features/clinical-data/components/missing-fields-alert";
import { SaveClinicalDraftButton } from "@/features/clinical-data/components/save-clinical-draft-button";
import { CLINICAL_SECTIONS } from "@/features/clinical-data/constants/clinical-sections.constants";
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
  readOnly?: boolean;
  statusMessage?: string;
}

export function ClinicalDataForm({
  caseId,
  initialValues = {},
  lastSavedAt,
  onCompleted,
  readOnly = false,
  statusMessage,
}: ClinicalDataFormProps) {
  const [activeSection, setActiveSection] = useState<ClinicalSectionId>(
    "maternal-information",
  );
  const [showValidationSummary, setShowValidationSummary] = useState(false);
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
      setShowValidationSummary(false);
      if (mode === "complete") {
        onCompleted?.();
      }
    },
  });

  const activeSectionIndex = CLINICAL_SECTIONS.findIndex(
    (section) => section.id === activeSection,
  );
  const previousSection = CLINICAL_SECTIONS[activeSectionIndex - 1];
  const nextSection = CLINICAL_SECTIONS[activeSectionIndex + 1];
  const hasClinicalValues = Object.values(initialValues).some(
    (value) => value !== undefined && value !== null && value !== "",
  );

  const navigateToSection = (sectionId: ClinicalSectionId) => {
    setActiveSection(sectionId);
    window.requestAnimationFrame(() => {
      document
        .getElementById("clinical-entry-panel")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const focusField = (fieldName: string) => {
    const section = CLINICAL_SECTIONS.find((candidate) =>
      candidate.fields.some((field) => field.key === fieldName),
    );

    if (section) {
      setActiveSection(section.id);
    }

    window.setTimeout(() => {
      const element = document.getElementById(`clinical-${fieldName}`);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      element?.focus();
    }, 0);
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
      const firstField = result.error.issues[0]?.path[0];
      if (typeof firstField === "string") {
        focusField(firstField);
      }
      toast.error("Correct the highlighted value before saving this draft.");
      return;
    }

    saveMutation.mutate({ values: result.data, mode: "draft" });
  };

  const submitComplete = form.handleSubmit(
    (values) => {
      setShowValidationSummary(false);
      saveMutation.mutate({
        values: normalizeClinicalData(values),
        mode: "complete",
      });
    },
    (errors) => {
      setShowValidationSummary(true);
      const firstInvalidField = Object.keys(errors)[0];
      if (firstInvalidField) {
        focusField(firstInvalidField);
      }
      toast.error("Complete the required clinical fields before continuing.");
    },
  );

  const activeSectionDefinition = CLINICAL_SECTIONS.find((section) => section.id === activeSection);

  if (readOnly && !hasClinicalValues) {
    return (
      <div className="space-y-4">
        {statusMessage ? (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground">
            <LuLock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <p>{statusMessage}</p>
          </div>
        ) : null}
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
          <LuDatabase className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
          <h2 className="mt-3 text-base font-semibold text-foreground">
            No clinical data is available
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            This case does not contain a saved clinical-data snapshot. Inputs
            cannot be added while the case is locked.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submitComplete} noValidate className="space-y-4">
      {readOnly && statusMessage ? (
        <div
          className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground"
          role="status"
        >
          <LuLock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p>{statusMessage}</p>
        </div>
      ) : null}

      <ClinicalDataSummary
        progress={progress}
        missingCount={missingFieldLabels.length}
        lastSavedAt={lastSavedAt}
        isDirty={form.formState.isDirty}
        readOnly={readOnly}
      />

      <ClinicalFormNavigation
        activeSection={activeSection}
        sectionProgress={sectionProgress}
        onSectionChange={navigateToSection}
      />

      <div id="clinical-entry-panel" className="mx-auto max-w-5xl scroll-mt-24 space-y-4">
        {showValidationSummary && !readOnly ? (
          <MissingFieldsAlert missingFieldLabels={missingFieldLabels} />
        ) : null}

        <fieldset disabled={readOnly} className="min-w-0">
          {activeSectionDefinition ? <ClinicalSchemaSection section={activeSectionDefinition} form={form} /> : null}
        </fieldset>

        <div className="flex items-center justify-between gap-3">
          {previousSection ? (
            <button
              type="button"
              onClick={() => navigateToSection(previousSection.id)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              <LuArrowLeft className="size-4" aria-hidden="true" />
              Previous
            </button>
          ) : (
            <span />
          )}
          {nextSection ? (
            <button
              type="button"
              onClick={() => navigateToSection(nextSection.id)}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Next section
              <LuArrowRight className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {!readOnly ? (
        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/85 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            Save an incomplete draft at any time. Continue validates every
            required model input.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <SaveClinicalDraftButton
              isSaving={
                saveMutation.isPending &&
                saveMutation.variables?.mode === "draft"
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
                : "Save and continue"}
            </button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
