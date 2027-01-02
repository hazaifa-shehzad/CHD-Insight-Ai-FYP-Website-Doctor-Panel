"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormRegister } from "react-hook-form";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";
import { FiLock } from "react-icons/fi";
import { useChangePassword } from "@/features/doctor/profile/hooks/use-change-password";
import { changePasswordSchema, type ChangePasswordFormValues } from "@/features/doctor/profile/schemas/change-password.schema";

interface PasswordFieldProps { id: keyof ChangePasswordFormValues; label: string; autoComplete: string; error?: string; register: UseFormRegister<ChangePasswordFormValues>; disabled: boolean }
function PasswordField({ id, label, autoComplete, error, register, disabled }: PasswordFieldProps) {
  return <div className="space-y-2"><label htmlFor={id} className="text-sm font-semibold text-foreground">{label}</label><input id={id} type="password" autoComplete={autoComplete} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60" {...register(id)} />{error ? <p id={`${id}-error`} role="alert" className="text-sm text-destructive">{error}</p> : null}</div>;
}

export function ChangePasswordForm() {
  const mutation = useChangePassword();
  const form = useForm<ChangePasswordFormValues>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" }, mode: "onBlur" });
  const onSubmit = form.handleSubmit(async (values) => {
    await mutation.mutate({ currentPassword: values.currentPassword, newPassword: values.newPassword });
  });
  return (
    <form method="post" onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6" noValidate>
      <div className="flex gap-3"><div><h2 className="text-xl font-semibold text-card-foreground">Change password</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Use a strong password that is unique to CHD Insight AI.</p></div></div>
      {mutation.error ? <p className="mt-3 text-sm text-destructive" role="alert">{getAuthErrorMessage(mutation.error,"change")}</p> : null}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <PasswordField id="currentPassword" label="Current password" autoComplete="current-password" register={form.register} disabled={mutation.isPending} error={form.formState.errors.currentPassword?.message} />
        <PasswordField id="newPassword" label="New password" autoComplete="new-password" register={form.register} disabled={mutation.isPending} error={form.formState.errors.newPassword?.message} />
        <PasswordField id="confirmPassword" label="Confirm new password" autoComplete="new-password" register={form.register} disabled={mutation.isPending} error={form.formState.errors.confirmPassword?.message} />
      </div>
      <div className="mt-6 flex justify-end border-t border-border pt-5"><button type="submit" disabled={mutation.isPending} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"><FiLock aria-hidden="true" />{mutation.isPending ? "Updating password…" : "Update password"}</button></div>
    </form>
  );
}
