"use client";

import { useState, useRef } from "react";
import {
  ClinicalEligibilityFields,
  SavedClinicalSummary,
} from "./clinical-eligibility";
import type { ClinicalFieldDefinition } from "../types/clinical-field.types";
import { clinicalError } from "../hooks/use-save-clinical-data";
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
import { clinicalValuesSchema } from "@/features/clinical-data/schemas/clinical-data.schema";
import type {
  ClinicalDataRecord,
  ClinicalDataValues,
} from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";
import {
  clinicalChanges,
  emptyEligibility,
} from "@/features/clinical-data/utils/clinical-form.utils";

const sectionButtonClassName =
  "inline-flex min-h-11 items-center gap-2 rounded-lg px-3 -mx-3 text-left text-[0.9375rem] font-semibold text-primary-strong transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring";

interface ClinicalDataFormProps {
  caseId: string;
  record: ClinicalDataRecord | null;
  fields: ClinicalFieldDefinition[];
  onCompleted?: () => void;
  readOnly?: boolean;
  statusMessage?: string;
}

export function ClinicalDataForm({
  caseId,
  record,
  fields,
  onCompleted,
  readOnly = false,
  statusMessage,
}: ClinicalDataFormProps) {
  const [activeSection, setActiveSection] = useState<ClinicalSectionId>(
    "maternal-information",
  );
  const [showValidationSummary, setShowValidationSummary] = useState(false);
  // Freeze the editing baseline. A refetch may tell us the record changed,
  // but must never replace a doctor's work in progress.
  const [baseline, setBaseline] = useState(record);
  const [answers, setAnswers] = useState(
    record?.eligibility ?? emptyEligibility,
  );
  const locked = useRef(false);
  const form = useForm<ClinicalDataValues>({
    defaultValues: baseline?.values ?? {},
  });
  const { progress, sectionStatus, missingFieldLabels } =
    useClinicalFormProgress(form.control);
  const saveMutation = useSaveClinicalData(
    caseId,
    fields,
    baseline?.updatedAt ?? null,
  );
  const changedElsewhere =
    baseline?.updatedAt !== record?.updatedAt && !saveMutation.isPending;
  const originalAnswers = baseline?.eligibility ?? emptyEligibility;
  const dirty =
    form.formState.isDirty ||
    answers.singletonPregnancyConfirmed !==
      originalAnswers.singletonPregnancyConfirmed ||
    answers.prenatalFetalCardiacExamConfirmed !==
      originalAnswers.prenatalFetalCardiacExamConfirmed;
  const blocked = readOnly || saveMutation.isPending || changedElsewhere;

  const activeSectionIndex = CLINICAL_SECTIONS.findIndex(
    (section) => section.id === activeSection,
  );
  const previousSection = CLINICAL_SECTIONS[activeSectionIndex - 1];
  const nextSection = CLINICAL_SECTIONS[activeSectionIndex + 1];
  const navigateToSection = (sectionId: ClinicalSectionId) => {
    setActiveSection(sectionId);
    window.requestAnimationFrame(() => {
      // only move the page when the top of the new section is out of sight
      const panel = document.getElementById("clinical-entry-panel");
      const top = panel?.getBoundingClientRect().top ?? 0;
      if (top < 80 || top > window.innerHeight * 0.6) {
        panel?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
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

  function load(saved: ClinicalDataRecord | null) {
    form.reset(saved?.values ?? {});
    setBaseline(saved);
    setAnswers(saved?.eligibility ?? emptyEligibility);
    setShowValidationSummary(false);
  }

  function save(mode: "draft" | "complete") {
    if (blocked || locked.current) return;
    form.clearErrors();
    const result = clinicalValuesSchema(fields, mode === "complete").safeParse(
      form.getValues(),
    );
    if (!result.success) {
      setShowValidationSummary(mode === "complete");
      for (const issue of result.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string")
          form.setError(key as Path<ClinicalDataValues>, {
            type: "validate",
            message: issue.message,
          });
      }
      const first = result.error.issues[0]?.path[0];
      if (typeof first === "string") focusField(first);
      toast.error("Correct the highlighted fields before saving.");
      return;
    }
    locked.current = true;
    saveMutation.mutate(clinicalChanges(baseline, result.data, answers, mode), {
      onSuccess: ({ data }) => {
        load(data);
        toast.success(
          data.status === "complete"
            ? "Clinical form completed."
            : "Clinical draft saved.",
        );
        if (data.status === "complete") onCompleted?.();
      },
      onSettled: () => {
        locked.current = false;
      },
    });
  }

  const activeSectionDefinition = CLINICAL_SECTIONS[activeSectionIndex];
  if (readOnly && !record) {
    return (
      <div className="space-y-4">
        {statusMessage ? (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground">
            <LuLock
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <p>{statusMessage}</p>
          </div>
        ) : null}
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center shadow-sm">
          <LuDatabase
            className="mx-auto size-7 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-foreground">
            No clinical data is available
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
            This case does not contain a saved clinical form. Inputs cannot be
            added while the case is locked.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save("complete");
      }}
      noValidate
      className="space-y-4"
    >
      {saveMutation.isError && (
        <p className="text-sm text-destructive" role="alert">
          {clinicalError(saveMutation.error, true)}
        </p>
      )}
      {changedElsewhere && (
        <div
          role="alert"
          className="rounded-lg border border-border bg-card p-4 text-sm"
        >
          The saved record has changed. Your current form is still shown.{" "}
          <button
            type="button"
            className="underline"
            onClick={() => {
              load(record);
              saveMutation.reset();
            }}
          >
            Discard local edits and load saved record
          </button>
        </div>
      )}
      {readOnly && statusMessage ? (
        <div
          className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-foreground"
          role="status"
        >
          <LuLock
            className="mt-0.5 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <p>{statusMessage}</p>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
        <aside
          aria-label="Clinical form progress"
          className="space-y-5 self-start rounded-xl border border-border bg-card p-5 shadow-sm xl:sticky xl:top-28"
        >
          <ClinicalDataSummary
            progress={progress}
            missingCount={missingFieldLabels.length}
            lastSavedAt={baseline?.updatedAt}
            isDirty={dirty}
            readOnly={readOnly}
          />
          <SavedClinicalSummary record={baseline} />
          <ClinicalFormNavigation
            activeSection={activeSection}
            sectionStatus={sectionStatus}
            onSectionChange={navigateToSection}
          />
        </aside>

        <div
          id="clinical-entry-panel"
          className="flex min-w-0 scroll-mt-28 flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
        >
          {showValidationSummary && !readOnly ? (
            <MissingFieldsAlert missingFieldLabels={missingFieldLabels} />
          ) : null}

          <fieldset disabled={blocked} className="min-w-0">
            {activeSectionDefinition ? (
              <ClinicalSchemaSection
                key={activeSectionDefinition.id + (baseline?.updatedAt ?? "")}
                section={{
                  ...activeSectionDefinition,
                  fields: fields.filter(
                    (field) => field.section === activeSection,
                  ),
                }}
                form={form}
              />
            ) : null}
            {activeSection === "maternal-information" && (
              <ClinicalEligibilityFields
                value={answers}
                onChange={setAnswers}
              />
            )}
          </fieldset>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            {previousSection ? (
              <button
                type="button"
                onClick={() => navigateToSection(previousSection.id)}
                className={sectionButtonClassName}
              >
                <LuArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                {previousSection.title}
              </button>
            ) : (
              <span />
            )}
            {nextSection ? (
              <button
                type="button"
                onClick={() => navigateToSection(nextSection.id)}
                className={`${sectionButtonClassName} ml-auto`}
              >
                Next: {nextSection.title}
                <LuArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {!readOnly ? (
        <div className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <p className="hidden px-2 text-sm leading-6 text-muted-foreground sm:block">
            You can save a draft at any time. All required fields are needed to
            continue to uploads.
          </p>
          <div className="grid shrink-0 grid-cols-[auto_1fr] gap-2 sm:flex">
            <SaveClinicalDraftButton
              isSaving={
                saveMutation.isPending &&
                saveMutation.variables?.mode === "draft"
              }
              disabled={!dirty || blocked}
              onSave={() => save("draft")}
            />
            <button
              type="submit"
              disabled={blocked}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[0.9375rem] font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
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
