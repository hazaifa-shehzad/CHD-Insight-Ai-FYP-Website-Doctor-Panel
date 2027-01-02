"use client";

import { useRef, useState, type FormEvent } from "react";
import { FiSave } from "react-icons/fi";
import { toast } from "sonner";
import { useUpdateProfile } from "@/features/doctor/profile/hooks/use-update-profile";
import {
  findProfileErrors,
  PROFILE_FIELDS,
  type ProfileChanges,
  type ProfileField as FieldName,
} from "@/features/doctor/profile/schemas/profile.schema";
import type { DoctorProfile } from "@/features/doctor/profile/types/profile.types";
import {
  getProfileChanges,
  profileWriteError,
  toProfileFormValues,
} from "@/features/doctor/profile/utils/profile.utils";

const FIELDS: ReadonlyArray<{
  id: FieldName;
  label: string;
  autoComplete?: string;
  required?: boolean;
  wide?: boolean;
}> = [
  {
    id: "firstName",
    label: "First name",
    autoComplete: "given-name",
    required: true,
  },
  {
    id: "lastName",
    label: "Last name",
    autoComplete: "family-name",
    required: true,
  },
  { id: "title", label: "Professional title" },
  { id: "specialization", label: "Specialization" },
  { id: "medicalLicenseNumber", label: "Medical license number" },
  { id: "phoneNumber", label: "Phone number", autoComplete: "tel" },
  {
    id: "institution",
    label: "Institution",
    autoComplete: "organization",
    wide: true,
  },
];

interface ProfileFieldProps {
  id: FieldName;
  label: string;
  autoComplete?: string;
  required: boolean;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

function ProfileField({
  id,
  label,
  error,
  required,
  onChange,
  ...input
}: ProfileFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
        {required ? null : (
          <span className="font-normal text-muted-foreground"> (optional)</span>
        )}
      </label>
      <input
        {...input}
        id={id}
        name={id}
        type="text"
        aria-required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Holds only what the doctor typed. Everything else always shows the stored profile,
 * so a refresh in the background never removes unsaved text.
 */
export function EditProfileForm({ profile }: { profile: DoctorProfile }) {
  const mutation = useUpdateProfile();
  const [edits, setEdits] = useState<ProfileChanges>({});
  const [checked, setChecked] = useState<ReadonlySet<FieldName>>(new Set());
  const sending = useRef(false);

  const saved = toProfileFormValues(profile);
  const changes = getProfileChanges(edits, saved);
  const errors = findProfileErrors(changes, saved);
  const changed = Object.keys(changes).length > 0;
  const disabled = mutation.isPending;

  const discard = () => {
    setEdits({});
    setChecked(new Set());
    mutation.reset();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current || !changed) return;
    const invalid = FIELDS.find(({ id }) => errors[id]);
    if (invalid) {
      setChecked(new Set(PROFILE_FIELDS));
      event.currentTarget.querySelector<HTMLElement>(`#${invalid.id}`)?.focus();
      return;
    }
    sending.current = true;
    mutation.mutate(changes, {
      onSuccess: () => {
        discard();
        toast.success("Profile saved.");
      },
      onSettled: () => {
        sending.current = false;
      },
    });
  };

  return (
    <form
      onSubmit={submit}
      aria-label="Professional information"
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      noValidate
    >
      <h2 className="text-xl font-semibold text-card-foreground">
        Professional information
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        Your name appears in the portal and in reports you create from now on.
        Report files that already exist do not change.
      </p>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {FIELDS.map(({ id, wide, required, ...field }) => (
          <div key={id} className={wide ? "sm:col-span-2" : undefined}>
            <ProfileField
              {...field}
              id={id}
              // An account with a single name has no last name to ask for.
              required={Boolean(
                required && (id === "firstName" || saved.lastName),
              )}
              value={edits[id] ?? saved[id]}
              error={checked.has(id) ? errors[id] : undefined}
              disabled={disabled}
              onChange={(value) =>
                setEdits((current) => ({ ...current, [id]: value }))
              }
              onBlur={() => setChecked((current) => new Set(current).add(id))}
            />
          </div>
        ))}
      </div>
      {mutation.error ? (
        <p role="alert" className="mt-5 text-sm text-destructive">
          {profileWriteError(mutation.error)}
        </p>
      ) : null}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={discard}
          disabled={disabled || Object.keys(edits).length === 0}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          Reset changes
        </button>
        <button
          type="submit"
          disabled={disabled || !changed}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSave aria-hidden="true" />
          {disabled ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}
