"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useSyncExternalStore } from "react";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import {
  HiOutlineArrowLeft,
  HiOutlineCheckCircle,
  HiOutlineDocumentDuplicate,
} from "react-icons/hi2";

import { choiceStyles, controlStyles } from "@/components/ui/field-styles";
import {
  newCaseSchema,
  type NewCaseFormValues,
} from "@/features/cases/schemas/case.schema";

export interface CaseFieldRegistrations {
  studyDate: UseFormRegisterReturn;
  referringClinician: UseFormRegisterReturn;
  facility: UseFormRegisterReturn;
  priority: UseFormRegisterReturn;
  clinicalNotes: UseFormRegisterReturn;
}

export interface CaseFieldErrors {
  studyDate?: string;
  referringClinician?: string;
  facility?: string;
  priority?: string;
  clinicalNotes?: string;
}

interface CaseFormFieldsProps {
  registrations: CaseFieldRegistrations;
  errors: CaseFieldErrors;
  /** Shown beside the referral fields, for example where they came from. */
  referralNote?: string;
  disabled?: boolean;
}

/** Today where the doctor is. toISOString would give the date in UTC. */
function localToday(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
const noSubscription = () => () => undefined;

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
  return (
    <div className="grid content-start gap-2">
      <label
        className="text-[0.9375rem] font-semibold text-foreground"
        htmlFor={htmlFor}
      >
        {label}
        {required ? <RequiredMark /> : null}
      </label>
      {children}
      <FieldError id={htmlFor} message={error} />
    </div>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-1 text-destructive">
      *
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p className="text-sm font-medium text-destructive" id={`${id}-error`}>
      {message}
    </p>
  ) : null;
}

/** A short explanation on the left, its fields on the right. */
function FieldGroup({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-5 border-t border-border py-7 first:border-t-0 first:pt-0 last:pb-0 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-10">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{note}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">{children}</div>
    </section>
  );
}

const inputClassName = `h-12 ${controlStyles}`;

const PRIORITIES = [
  { value: "routine", label: "Routine" },
  { value: "urgent", label: "Urgent" },
] as const;

export function CaseFormFields({
  registrations,
  errors,
  referralNote = "Who sent this case, and from where.",
  disabled = false,
}: CaseFormFieldsProps) {
  // only the browser knows the doctor's own date
  const today = useSyncExternalStore(
    noSubscription,
    localToday,
    () => undefined,
  );

  return (
    <div>
      <FieldGroup title="Study" note="When it was done, and how soon it needs review.">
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
            aria-required="true"
            className={inputClassName}
            disabled={disabled}
            id="studyDate"
            max={today}
            type="date"
          />
        </FieldShell>
        <fieldset
          aria-describedby={errors.priority ? "priority-error" : undefined}
          className="grid min-w-0 content-start gap-2"
          disabled={disabled}
        >
          <legend className="mb-2 text-[0.9375rem] font-semibold text-foreground">
            Priority
            <RequiredMark />
          </legend>
          <div className={choiceStyles.row}>
            {PRIORITIES.map(({ value, label }) => (
              <label
                className={`${choiceStyles.item} ${choiceStyles.on} basis-0`}
                key={value}
              >
                <input
                  {...registrations.priority}
                  className={choiceStyles.input}
                  type="radio"
                  value={value}
                />
                {label}
              </label>
            ))}
          </div>
          <FieldError id="priority" message={errors.priority} />
        </fieldset>
      </FieldGroup>

      <FieldGroup title="Referral" note={referralNote}>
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
            aria-required="true"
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
            aria-required="true"
            className={inputClassName}
            disabled={disabled}
            id="facility"
            placeholder="Hospital or diagnostic centre"
          />
        </FieldShell>
      </FieldGroup>

      <FieldGroup
        title="Notes"
        note="Optional instructions or administrative context for the case."
      >
        <div className="md:col-span-2">
          <FieldShell
            error={errors.clinicalNotes}
            htmlFor="clinicalNotes"
            label="Referral or workflow notes"
          >
            <textarea
              {...registrations.clinicalNotes}
              aria-describedby={
                errors.clinicalNotes ? "clinicalNotes-error" : undefined
              }
              aria-invalid={Boolean(errors.clinicalNotes)}
              className={`min-h-28 resize-y py-3 leading-6 ${controlStyles}`}
              disabled={disabled}
              id="clinicalNotes"
            />
          </FieldShell>
        </div>
      </FieldGroup>
    </div>
  );
}

interface NewCaseFormProps {
  onSubmit: (
    values: NewCaseFormValues,
    intent: "draft" | "continue",
  ) => Promise<void> | void;
  onCancel: () => void;
  submissionIntent?: "draft" | "continue" | null;
  referringClinicianDefault?: string;
  facilityDefault?: string;
}

export function NewCaseForm({
  onSubmit,
  onCancel,
  submissionIntent = null,
  referringClinicianDefault = "",
  facilityDefault = "",
}: NewCaseFormProps) {
  const isSubmitting = submissionIntent !== null;
  const {
    register,
    handleSubmit,
    getFieldState,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<NewCaseFormValues>({
    resolver: zodResolver(newCaseSchema),
    defaultValues: {
      studyDate: localToday(),
      referringClinician: "",
      facility: "",
      priority: "routine",
      clinicalNotes: "",
    },
  });

  useEffect(() => {
    if (
      referringClinicianDefault &&
      !getFieldState("referringClinician").isDirty &&
      !getValues("referringClinician")
    ) {
      setValue("referringClinician", referringClinicianDefault);
    }

    if (
      facilityDefault &&
      !getFieldState("facility").isDirty &&
      !getValues("facility")
    ) {
      setValue("facility", facilityDefault);
    }
  }, [
    facilityDefault,
    getFieldState,
    getValues,
    referringClinicianDefault,
    setValue,
  ]);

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
      onSubmit={handleSubmit((values) => onSubmit(values, "continue"))}
    >
      <CaseFormFields
        disabled={isSubmitting}
        errors={fieldErrors}
        referralNote={
          referringClinicianDefault || facilityDefault
            ? "Filled in from your profile. Change it if the case came from someone else."
            : undefined
        }
        registrations={registrations}
      />

      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          className="inline-flex h-12 items-center justify-center gap-2 rounded-lg px-4 text-[0.9375rem] font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 sm:-ml-4"
          disabled={isSubmitting}
          onClick={onCancel}
          type="button"
        >
          <HiOutlineArrowLeft aria-hidden="true" className="size-4" />
          Cancel
        </button>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-input bg-card px-5 text-[0.9375rem] font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting}
            onClick={handleSubmit((values) => onSubmit(values, "draft"))}
            type="button"
          >
            <HiOutlineDocumentDuplicate aria-hidden="true" className="size-4" />
            {submissionIntent === "draft" ? "Saving draft…" : "Save draft"}
          </button>
          <button
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-[0.9375rem] font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            <HiOutlineCheckCircle aria-hidden="true" className="size-5" />
            {submissionIntent === "continue"
              ? "Creating case…"
              : "Create and continue"}
          </button>
        </div>
      </div>
    </form>
  );
}
