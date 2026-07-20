"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { HiOutlineCheck, HiOutlineXMark } from "react-icons/hi2";

import {
  CaseFormFields,
  type CaseFieldErrors,
  type CaseFieldRegistrations,
} from "@/features/cases/components/new-case-form";
import { CASE_STATUS_OPTIONS } from "@/features/cases/constants/case.constants";
import {
  editCaseSchema,
  type EditCaseFormValues,
} from "@/features/cases/schemas/case.schema";
import type { ClinicalCase } from "@/features/cases/types/case.types";

interface EditCaseFormProps {
  clinicalCase: ClinicalCase;
  onSubmit: (values: EditCaseFormValues) => Promise<void> | void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function EditCaseForm({
  clinicalCase,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: EditCaseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<EditCaseFormValues>({
    resolver: zodResolver(editCaseSchema),
    defaultValues: {
      patientIdentifier: clinicalCase.patientIdentifier,
      patientName: clinicalCase.patientName,
      maternalAge: clinicalCase.maternalAge,
      gestationalAgeWeeks: clinicalCase.gestationalAgeWeeks,
      studyDate: clinicalCase.studyDate,
      referringClinician: clinicalCase.referringClinician,
      facility: clinicalCase.facility,
      priority: clinicalCase.priority,
      status:
        clinicalCase.status === "archived" ? "submitted" : clinicalCase.status,
      suspectedChdType: clinicalCase.suspectedChdType ?? "",
      clinicalNotes: clinicalCase.clinicalNotes ?? "",
    },
  });

  const registrations: CaseFieldRegistrations = {
    patientIdentifier: register("patientIdentifier"),
    patientName: register("patientName"),
    maternalAge: register("maternalAge", { valueAsNumber: true }),
    gestationalAgeWeeks: register("gestationalAgeWeeks", {
      valueAsNumber: true,
    }),
    studyDate: register("studyDate"),
    referringClinician: register("referringClinician"),
    facility: register("facility"),
    priority: register("priority"),
    suspectedChdType: register("suspectedChdType"),
    clinicalNotes: register("clinicalNotes"),
  };

  const fieldErrors: CaseFieldErrors = {
    patientIdentifier: errors.patientIdentifier?.message,
    patientName: errors.patientName?.message,
    maternalAge: errors.maternalAge?.message,
    gestationalAgeWeeks: errors.gestationalAgeWeeks?.message,
    studyDate: errors.studyDate?.message,
    referringClinician: errors.referringClinician?.message,
    facility: errors.facility?.message,
    priority: errors.priority?.message,
    suspectedChdType: errors.suspectedChdType?.message,
    clinicalNotes: errors.clinicalNotes?.message,
  };

  return (
    <form
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">
          Edit case details
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update clinical information and workflow status for{" "}
          {clinicalCase.caseNumber}.
        </p>
      </div>

      <CaseFormFields
        disabled={isSubmitting}
        errors={fieldErrors}
        registrations={registrations}
      />

      <label className="mt-5 grid gap-1.5" htmlFor="status">
        <span className="text-sm font-medium text-foreground">
          Workflow status
        </span>
        <select
          {...register("status")}
          aria-describedby={errors.status ? "status-error" : undefined}
          aria-invalid={Boolean(errors.status)}
          className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          id="status"
        >
          {CASE_STATUS_OPTIONS.filter(
            (option) => option.value !== "all" && option.value !== "archived",
          ).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.status?.message ? (
          <span
            className="text-xs font-medium text-destructive"
            id="status-error"
          >
            {errors.status.message}
          </span>
        ) : null}
      </label>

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
