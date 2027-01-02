"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { HiOutlineCheck, HiOutlineXMark } from "react-icons/hi2";

import {
  CaseFormFields,
  type CaseFieldErrors,
  type CaseFieldRegistrations,
} from "@/features/cases/components/new-case-form";
import {
  editCaseSchema,
  type EditCaseFormValues,
} from "@/features/cases/schemas/case.schema";
import type { ClinicalCase } from "@/features/cases/types/case.types";

interface EditCaseFormProps {
  clinicalCase: ClinicalCase;
  onSubmit: (
    values: EditCaseFormValues,
    version: string,
  ) => Promise<void> | void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function EditCaseForm({
  clinicalCase,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: EditCaseFormProps) {
  const [version] = useState(clinicalCase.updatedAt);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EditCaseFormValues>({
    resolver: zodResolver(editCaseSchema),
    defaultValues: {
      studyDate: clinicalCase.studyDate,
      referringClinician: clinicalCase.referringClinician,
      facility: clinicalCase.facility,
      priority: clinicalCase.priority,
      clinicalNotes: clinicalCase.clinicalNotes ?? "",
    },
  });

  const registrations: CaseFieldRegistrations = {
    studyDate: register("studyDate"),
    referringClinician: register("referringClinician"),
    facility: register("facility"),
    priority: register("priority"),
    clinicalNotes: register("clinicalNotes"),
  };

  const fieldErrors: CaseFieldErrors = {
    studyDate: errors.studyDate?.message,
    referringClinician: errors.referringClinician?.message,
    facility: errors.facility?.message,
    priority: errors.priority?.message,
    clinicalNotes: errors.clinicalNotes?.message,
  };

  return (
    <form
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      noValidate
      onSubmit={handleSubmit((values) => onSubmit(values, version))}
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">
          Edit case details
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update case information for {clinicalCase.caseReference}. The case
          reference cannot be changed. Changing the study date or facility
          returns the case to draft and requires fresh clinical approval.
        </p>
      </div>

      <label className="mb-5 grid gap-1.5" htmlFor="caseReference">
        <span className="text-sm font-medium text-foreground">
          Case reference
        </span>
        <input
          className="h-11 w-full cursor-not-allowed rounded-lg border border-border bg-muted px-3 text-sm font-medium text-muted-foreground"
          id="caseReference"
          readOnly
          value={clinicalCase.caseReference}
        />
      </label>

      <CaseFormFields
        disabled={isSubmitting}
        errors={fieldErrors}
        registrations={registrations}
      />

      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          <HiOutlineXMark aria-hidden="true" className="size-5" />
          Cancel
        </button>
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting || !isDirty}
          type="submit"
        >
          <HiOutlineCheck aria-hidden="true" className="size-5" />
          {isSubmitting ? "Saving changes…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
