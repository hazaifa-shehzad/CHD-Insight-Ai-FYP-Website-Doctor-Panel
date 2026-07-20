"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, type UseFormRegister } from "react-hook-form";
import { FiSave } from "react-icons/fi";
import { useUpdateProfile } from "@/features/doctor/profile/hooks/use-update-profile";
import { profileSchema, type ProfileFormValues } from "@/features/doctor/profile/schemas/profile.schema";
import type { DoctorProfile } from "@/features/doctor/profile/types/profile.types";
import { toProfileFormValues, toUpdateProfileInput } from "@/features/doctor/profile/utils/profile.utils";

interface EditProfileFormProps { profile: DoctorProfile }
interface FieldProps { id: keyof ProfileFormValues; label: string; autoComplete?: string; error?: string; register: UseFormRegister<ProfileFormValues>; disabled: boolean }

function ProfileField({ id, label, autoComplete, error, register, disabled }: FieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</label>
      <input id={id} type="text" autoComplete={autoComplete} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60" {...register(id)} />
      {error ? <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

export function EditProfileForm({ profile }: EditProfileFormProps) {
  const mutation = useUpdateProfile();
  const form = useForm<ProfileFormValues>({ resolver: zodResolver(profileSchema), defaultValues: toProfileFormValues(profile), mode: "onBlur" });
  useEffect(() => { form.reset(toProfileFormValues(profile)); }, [form, profile]);
  const onSubmit = form.handleSubmit(async (values) => {
    const updated = await mutation.mutateAsync(toUpdateProfileInput(values));
    form.reset(toProfileFormValues(updated));
  });
  return (
    <form onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" noValidate>
      <div><h2 className="text-xl font-semibold text-card-foreground">Professional information</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Keep your approved clinical identity and contact information accurate.</p></div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <ProfileField id="firstName" label="First name" autoComplete="given-name" register={form.register} disabled={mutation.isPending} error={form.formState.errors.firstName?.message} />
        <ProfileField id="lastName" label="Last name" autoComplete="family-name" register={form.register} disabled={mutation.isPending} error={form.formState.errors.lastName?.message} />
        <ProfileField id="title" label="Professional title" register={form.register} disabled={mutation.isPending} error={form.formState.errors.title?.message} />
        <ProfileField id="specialization" label="Specialization" register={form.register} disabled={mutation.isPending} error={form.formState.errors.specialization?.message} />
        <ProfileField id="medicalLicenseNumber" label="Medical license number" register={form.register} disabled={mutation.isPending} error={form.formState.errors.medicalLicenseNumber?.message} />
        <ProfileField id="phoneNumber" label="Phone number" autoComplete="tel" register={form.register} disabled={mutation.isPending} error={form.formState.errors.phoneNumber?.message} />
        <div className="sm:col-span-2"><ProfileField id="institution" label="Institution" autoComplete="organization" register={form.register} disabled={mutation.isPending} error={form.formState.errors.institution?.message} /></div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => form.reset(toProfileFormValues(profile))} disabled={mutation.isPending || !form.formState.isDirty} className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">Reset changes</button>
        <button type="submit" disabled={mutation.isPending || !form.formState.isDirty} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"><FiSave aria-hidden="true" />{mutation.isPending ? "Saving…" : "Save profile"}</button>
      </div>
    </form>
  );
}
