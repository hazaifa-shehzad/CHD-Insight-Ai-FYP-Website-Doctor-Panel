"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  HiOutlineArrowLeft,
  HiOutlineCheckCircle,
  HiOutlineDocumentDuplicate,
} from "react-icons/hi2";

import {
  newCaseSchema,
  type NewCaseFormValues,
} from "@/features/cases/schemas/case.schema";

export interface CaseFieldRegistrations {
  patientIdentifier: UseFormRegisterReturn;
  maternalAge: UseFormRegisterReturn;
  gestationalAgeWeeks: UseFormRegisterReturn;
  studyDate: UseFormRegisterReturn;
  referringClinician: UseFormRegisterReturn;
  facility: UseFormRegisterReturn;
  priority: UseFormRegisterReturn;
  clinicalNotes: UseFormRegisterReturn;
}

export interface CaseFieldErrors {
  patientIdentifier?: string;
  maternalAge?: string;
  gestationalAgeWeeks?: string;
  studyDate?: string;
  referringClinician?: string;
  facility?: string;
  priority?: string;
  clinicalNotes?: string;
}

interface CaseFormFieldsProps {
  registrations: CaseFieldRegistrations;
  errors: CaseFieldErrors;
  disabled?: boolean;
}

interface FieldShellProps {
  label: string;
  htmlFor: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

function FieldShell({
  label,
  htmlFor,
  error,
  required = false,
  children,
}: FieldShellProps) {
  const errorId = error ? `${htmlFor}-error` : undefined;

  return (
    <label className="grid gap-1.5" htmlFor={htmlFor}>
      <span className="text-sm font-medium text-foreground">
        {label}
        {required ? <span className="ml-1 text-destructive">*</span> : null}
      </span>
      {children}
      {error ? (
        <span className="text-xs font-medium text-destructive" id={errorId}>
          {error}
        </span>
      ) : null}
    </label>
  );
}

const inputClassName =
  "h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

export function CaseFormFields({
  registrations,
  errors,
  disabled = false,
}: CaseFormFieldsProps) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-5">
        <FieldShell
          error={errors.patientIdentifier}
          htmlFor="patientIdentifier"
          label="Anonymized case reference"
          required
        >
          <input
            {...registrations.patientIdentifier}
            aria-describedby={
              errors.patientIdentifier ? "patientIdentifier-error" : undefined
            }
            aria-invalid={Boolean(errors.patientIdentifier)}
            className={inputClassName}
            disabled={disabled}
            id="patientIdentifier"
            autoComplete="off"
            placeholder="e.g. CHD-2026-001"
          />
        </FieldShell>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <FieldShell
          error={errors.maternalAge}
          htmlFor="maternalAge"
          label="Maternal age"
          required
        >
          <input
            {...registrations.maternalAge}
            aria-describedby={
              errors.maternalAge ? "maternalAge-error" : undefined
            }
            aria-invalid={Boolean(errors.maternalAge)}
            className={inputClassName}
            disabled={disabled}
            id="maternalAge"
            inputMode="numeric"
            max={60}
            min={13}
            placeholder="Years"
            type="number"
          />
        </FieldShell>
        <FieldShell
          error={errors.gestationalAgeWeeks}
          htmlFor="gestationalAgeWeeks"
          label="Gestational age"
          required
        >
          <input
            {...registrations.gestationalAgeWeeks}
            aria-describedby={
              errors.gestationalAgeWeeks
                ? "gestationalAgeWeeks-error"
                : undefined
            }
            aria-invalid={Boolean(errors.gestationalAgeWeeks)}
            className={inputClassName}
            disabled={disabled}
            id="gestationalAgeWeeks"
            max={42}
            min={10}
            placeholder="Weeks"
            step="0.1"
            type="number"
          />
        </FieldShell>
        <FieldShell
          error={errors.studyDate}
          htmlFor="studyDate"
          label="Study date"
          required
        >
          <input
            {...registrations.studyDate}
            aria-describedby={errors.studyDate ? "studyDate-error" : undefined}
            aria-invalid={Boolean(errors.studyDate)}
            className={inputClassName}
            disabled={disabled}
            id="studyDate"
            max={new Date().toISOString().slice(0, 10)}
            type="date"
          />
        </FieldShell>
      </div>

      <div className="grid gap-5">
        <FieldShell
          error={errors.referringClinician}
          htmlFor="referringClinician"
          label="Referring clinician"
          required
        >
          <input
            {...registrations.referringClinician}
            aria-describedby={
              errors.referringClinician ? "referringClinician-error" : undefined
            }
            aria-invalid={Boolean(errors.referringClinician)}
            className={inputClassName}
            disabled={disabled}
            id="referringClinician"
            placeholder="Clinician name"
          />
        </FieldShell>
        <FieldShell
          error={errors.facility}
          htmlFor="facility"
          label="Facility"
          required
        >
          <input
            {...registrations.facility}
            aria-describedby={errors.facility ? "facility-error" : undefined}
            aria-invalid={Boolean(errors.facility)}
            className={inputClassName}
            disabled={disabled}
            id="facility"
            placeholder="Hospital or diagnostic centre"
          />
        </FieldShell>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <FieldShell
          error={errors.priority}
          htmlFor="priority"
          label="Priority"
          required
        >
          <select
            {...registrations.priority}
            aria-describedby={errors.priority ? "priority-error" : undefined}
            aria-invalid={Boolean(errors.priority)}
            className={inputClassName}
            disabled={disabled}
            id="priority"
          >
            <option value="routine">Routine</option>
            <option value="urgent">Urgent</option>
          </select>
        </FieldShell>
      </div>

      <FieldShell
        error={errors.clinicalNotes}
        htmlFor="clinicalNotes"
        label="Clinical notes"
      >
        <textarea
          {...registrations.clinicalNotes}
          aria-describedby={
            errors.clinicalNotes ? "clinicalNotes-error" : undefined
          }
          aria-invalid={Boolean(errors.clinicalNotes)}
          className="min-h-32 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={disabled}
          id="clinicalNotes"
          placeholder="Add relevant clinical observations, history, or review instructions"
        />
      </FieldShell>
    </div>
  );
}

interface NewCaseFormProps {
  onSubmit: (
    values: NewCaseFormValues,
    intent: "draft" | "submitted",
  ) => Promise<void> | void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function NewCaseForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: NewCaseFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewCaseFormValues>({
    resolver: zodResolver(newCaseSchema),
    defaultValues: {
      patientIdentifier: "",
      maternalAge: 28,
      gestationalAgeWeeks: 22,
      studyDate: new Date().toISOString().slice(0, 10),
      referringClinician: "",
      facility: "",
      priority: "routine",
      clinicalNotes: "",
    },
  });

  const registrations: CaseFieldRegistrations = {
    patientIdentifier: register("patientIdentifier"),
    maternalAge: register("maternalAge", { valueAsNumber: true }),
    gestationalAgeWeeks: register("gestationalAgeWeeks", {
      valueAsNumber: true,
    }),
    studyDate: register("studyDate"),
    referringClinician: register("referringClinician"),
    facility: register("facility"),
    priority: register("priority"),
    clinicalNotes: register("clinicalNotes"),
  };

  const fieldErrors: CaseFieldErrors = {
    patientIdentifier: errors.patientIdentifier?.message,
    maternalAge: errors.maternalAge?.message,
    gestationalAgeWeeks: errors.gestationalAgeWeeks?.message,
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
      onSubmit={handleSubmit((values) => onSubmit(values, "submitted"))}
    >
      <CaseFormFields
        disabled={isSubmitting}
        errors={fieldErrors}
        registrations={registrations}
      />

      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          <HiOutlineArrowLeft aria-hidden="true" className="size-4" />
          Cancel
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting}
            onClick={handleSubmit((values) => onSubmit(values, "draft"))}
            type="button"
          >
            <HiOutlineDocumentDuplicate aria-hidden="true" className="size-4" />
            Save draft
          </button>
          <button
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            <HiOutlineCheckCircle aria-hidden="true" className="size-5" />
            {isSubmitting ? "Creating case…" : "Create and continue"}
          </button>
        </div>
      </div>
    </form>
  );
}
