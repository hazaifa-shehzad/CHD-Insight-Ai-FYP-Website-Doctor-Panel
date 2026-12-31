"use client";

import type { ReactNode } from "react";
import type { FieldError, Resolver } from "react-hook-form";
import { useForm } from "react-hook-form";
import {
  FiAlertCircle,
  FiLoader,
} from "react-icons/fi";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import { contactApiEnabled } from "@/features/contact/api/contact.api";
import { ContactSuccessState } from "@/features/contact/components/contact-success-state";
import { CONTACT_FORM_DEFAULT_VALUES } from "@/features/contact/constants/contact.constants";
import { useSubmitContact } from "@/features/contact/hooks/use-submit-contact";
import { contactSchema } from "@/features/contact/schemas/contact.schema";
import {
  contactInquiryTypes,
  contactRoles,
  type ContactFormValues,
} from "@/features/contact/types/contact.types";

const fieldClassName =
  "min-h-12 w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60";

function buildFieldError(message: string, type: string): FieldError {
  return { message, type };
}

const contactResolver: Resolver<ContactFormValues> = async (values) => {
  const parsed = contactSchema.safeParse(values);

  if (parsed.success) {
    return { values: parsed.data, errors: {} };
  }

  const errors: {
    -readonly [Key in keyof ContactFormValues]?: FieldError;
  } = {};

  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    const error = buildFieldError(issue.message, issue.code);

    switch (field) {
      case "name":
        errors.name ??= error;
        break;
      case "email":
        errors.email ??= error;
        break;
      case "organization":
        errors.organization ??= error;
        break;
      case "role":
        errors.role ??= error;
        break;
      case "inquiryType":
        errors.inquiryType ??= error;
        break;
      case "subject":
        errors.subject ??= error;
        break;
      case "message":
        errors.message ??= error;
        break;
      case "consent":
        errors.consent ??= error;
        break;
      default:
        break;
    }
  }

  return { values: {}, errors };
};

interface FormFieldProps {
  readonly id: string;
  readonly label: string;
  readonly error?: FieldError;
  readonly required?: boolean;
  readonly children: ReactNode;
}

function FormField({ id, label, error, required = false, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-foreground">
        {label}
        {required ? <span className="ml-1 text-destructive" aria-hidden="true">*</span> : null}
      </label>
      {children}
      {error?.message ? (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm text-destructive" role="alert">
          <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0" />
          {error.message}
        </p>
      ) : null}
    </div>
  );
}

export function ContactForm() {
  const mutation = useSubmitContact();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: CONTACT_FORM_DEFAULT_VALUES,
    resolver: contactResolver,
    mode: "onBlur",
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await mutation.mutateAsync(values);
      reset(CONTACT_FORM_DEFAULT_VALUES);
      toast.success("Your enquiry has been submitted.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "The enquiry could not be submitted.";
      toast.error(message);
    }
  });

  const resetForm = () => {
    mutation.reset();
    reset(CONTACT_FORM_DEFAULT_VALUES);
  };

  if (mutation.isSuccess && mutation.data) {
    return <ContactSuccessState response={mutation.data} onReset={resetForm} />;
  }

  return (
    <section aria-labelledby="contact-form-title">
      <h2
        id="contact-form-title"
        className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl"
      >
        Send an enquiry
      </h2>
      <p className="mt-4 text-lg leading-8">
        Required fields are marked with an asterisk.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="contact-name" label="Full name" required error={errors.name}>
            <input
              id="contact-name"
              type="text"
              autoComplete="name"
              className={fieldClassName}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "contact-name-error" : undefined}
              disabled={mutation.isPending}
              {...register("name")}
            />
          </FormField>

          <FormField id="contact-email" label="Email address" required error={errors.email}>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              className={fieldClassName}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "contact-email-error" : undefined}
              disabled={mutation.isPending}
              {...register("email")}
            />
          </FormField>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField id="contact-organization" label="Organization" error={errors.organization}>
            <input
              id="contact-organization"
              type="text"
              autoComplete="organization"
              className={fieldClassName}
              aria-invalid={Boolean(errors.organization)}
              aria-describedby={errors.organization ? "contact-organization-error" : undefined}
              disabled={mutation.isPending}
              {...register("organization")}
            />
          </FormField>

          <FormField id="contact-role" label="Your role" required error={errors.role}>
            <select
              id="contact-role"
              className={fieldClassName}
              aria-invalid={Boolean(errors.role)}
              aria-describedby={errors.role ? "contact-role-error" : undefined}
              disabled={mutation.isPending}
              {...register("role")}
            >
              <option value="">Select a role</option>
              {contactRoles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField id="contact-inquiry-type" label="Enquiry type" required error={errors.inquiryType}>
          <select
            id="contact-inquiry-type"
            className={fieldClassName}
            aria-invalid={Boolean(errors.inquiryType)}
            aria-describedby={errors.inquiryType ? "contact-inquiry-type-error" : undefined}
            disabled={mutation.isPending}
            {...register("inquiryType")}
          >
            <option value="">Select an enquiry type</option>
            {contactInquiryTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </FormField>

        <FormField id="contact-subject" label="Subject" required error={errors.subject}>
          <input
            id="contact-subject"
            type="text"
            className={fieldClassName}
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? "contact-subject-error" : undefined}
            disabled={mutation.isPending}
            {...register("subject")}
          />
        </FormField>

        <FormField id="contact-message" label="Message" required error={errors.message}>
          <textarea
            id="contact-message"
            rows={7}
            className={`${fieldClassName} resize-y`}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : "contact-message-help"}
            disabled={mutation.isPending}
            {...register("message")}
          />
          {!errors.message ? (
            <p id="contact-message-help" className="mt-2 text-sm leading-6 text-muted-foreground">
              Include relevant project context, but do not include confidential patient or medical record information.
            </p>
          ) : null}
        </FormField>

        <div>
          <label className="flex cursor-pointer items-start gap-3 rounded-lg bg-muted p-4">
            <input
              type="checkbox"
              className="mt-1 size-4 accent-primary"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? "contact-consent-error" : undefined}
              disabled={mutation.isPending}
              {...register("consent")}
            />
            <span className="text-sm leading-6 text-foreground">
              I confirm that this message does not contain patient-identifying information, confidential medical records, or an urgent request for medical care.
            </span>
          </label>
          {errors.consent?.message ? (
            <p id="contact-consent-error" className="mt-2 flex items-start gap-1.5 text-sm text-destructive" role="alert">
              <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0" />
              {errors.consent.message}
            </p>
          ) : null}
        </div>

        {mutation.isError ? (
          <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-4 text-sm text-destructive" role="alert">
            <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{mutation.error.message || "The enquiry could not be submitted. Please review the form and try again."}</p>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={mutation.isPending || !contactApiEnabled}
          className={`${buttonStyles.primary} w-full sm:w-auto`}
        >
          {mutation.isPending ? (
            <>
              <FiLoader aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
              Sending enquiry
            </>
          ) : (
            "Send enquiry"
          )}
        </button>

        {contactApiEnabled ? null : (
          <p className="text-sm leading-6 text-muted-foreground">
            Messages cannot be sent from this page yet, because the contact
            service is not connected.
          </p>
        )}
      </form>
    </section>
  );
}
