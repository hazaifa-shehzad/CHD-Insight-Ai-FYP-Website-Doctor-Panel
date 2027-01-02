"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FiLock } from "react-icons/fi";
import { PasswordInput } from "@/auth/components/password-input";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";
import { useChangePassword } from "@/features/doctor/profile/hooks/use-change-password";
import {
  changePasswordSchema,
  type ChangePasswordFormValues,
} from "@/features/doctor/profile/schemas/change-password.schema";

const EMPTY: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function ChangePasswordForm() {
  const mutation = useChangePassword();
  const { register, handleSubmit, reset, formState } =
    useForm<ChangePasswordFormValues>({
      resolver: zodResolver(changePasswordSchema),
      defaultValues: EMPTY,
      mode: "onBlur",
    });
  const { errors } = formState;
  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    await mutation.mutate({ currentPassword, newPassword });
    // No password stays on the page after an attempt, whatever its outcome.
    reset(EMPTY);
  });
  const disabled = mutation.isPending;
  return (
    <form
      method="post"
      onSubmit={onSubmit}
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      noValidate
    >
      <h2 className="text-xl font-semibold text-card-foreground">
        Change password
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        Use a strong password that is unique to CHD Insight AI. After the change
        you are signed out on every device and sign in again.
      </p>
      {mutation.error ? (
        <p className="mt-3 text-sm text-destructive" role="alert">
          {getAuthErrorMessage(mutation.error, "change")}
        </p>
      ) : null}
      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <PasswordInput
          id="currentPassword"
          label="Current password"
          autoComplete="current-password"
          disabled={disabled}
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />
        <PasswordInput
          id="newPassword"
          label="New password"
          autoComplete="new-password"
          hint="12 to 128 characters."
          disabled={disabled}
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <PasswordInput
          id="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          disabled={disabled}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <div className="mt-6 flex justify-end border-t border-border pt-5">
        <button
          type="submit"
          disabled={disabled}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <FiLock aria-hidden="true" />
          {disabled ? "Updating password…" : "Update password"}
        </button>
      </div>
    </form>
  );
}
