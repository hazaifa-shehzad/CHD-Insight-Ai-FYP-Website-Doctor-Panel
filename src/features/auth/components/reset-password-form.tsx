"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlineLockClosed,
} from "react-icons/hi2";

import { PasswordInput } from "@/auth/components/password-input";
import {
  AUTH_MESSAGES,
  AUTH_ROUTES,
  AUTH_STYLES,
  AUTH_VALIDATION,
} from "@/auth/constants/auth.constants";
import { useResetPassword } from "@/auth/hooks/use-reset-password";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/auth/schemas/reset-password.schema";
import type { ResetPasswordRequest } from "@/auth/types/auth.types";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";

interface ResetPasswordFormProps {
  token?: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const resetPasswordMutation = useResetPassword();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: token ?? "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    const payload: ResetPasswordRequest = {
      token: values.token,
      password: values.password,
    };

    resetPasswordMutation.mutate(payload);
  });

  if (!token) {
    return (
      <div className="space-y-5">
        <div className={AUTH_STYLES.error} role="alert">
          {AUTH_MESSAGES.invalidResetLink}
        </div>
        <Link
          href={AUTH_ROUTES.forgotPassword}
          className={`${AUTH_STYLES.primaryButton} no-underline`}
        >
          Request a new reset link
        </Link>
        <Link href={AUTH_ROUTES.login} className={AUTH_STYLES.inlineLink}>
          Return to sign in
        </Link>
      </div>
    );
  }

  if (resetPasswordMutation.isSuccess) {
    return (
      <div className="space-y-5" aria-live="polite">
        <div className="border border-primary/25 bg-primary/10 p-5">
          <span className="inline-flex size-10 items-center justify-center bg-background text-primary shadow-sm ring-1 ring-border">
            <HiOutlineCheckCircle className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Password updated</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {AUTH_MESSAGES.resetPasswordSuccess} You can now sign in with your
            new password.
          </p>
        </div>

        <Link
          href={AUTH_ROUTES.login}
          className={`${AUTH_STYLES.primaryButton} no-underline`}
        >
          Continue to sign in
        </Link>
      </div>
    );
  }

  const requestError = resetPasswordMutation.error
    ? getAuthErrorMessage(resetPasswordMutation.error)
    : null;

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <input type="hidden" {...register("token")} />

      {requestError ? (
        <div className={AUTH_STYLES.error} role="alert" aria-live="polite">
          {requestError}
        </div>
      ) : null}

      <PasswordInput
        id="new-password"
        label="New password"
        autoComplete="new-password"
        placeholder="Create a secure password"
        disabled={resetPasswordMutation.isPending}
        error={errors.password?.message}
        hint={`Use at least ${AUTH_VALIDATION.resetPasswordMinLength} characters with uppercase, lowercase, and a number.`}
        {...register("password")}
      />

      <PasswordInput
        id="confirm-password"
        label="Confirm new password"
        autoComplete="new-password"
        placeholder="Re-enter your new password"
        disabled={resetPasswordMutation.isPending}
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <button
        type="submit"
        className={AUTH_STYLES.primaryButton}
        disabled={resetPasswordMutation.isPending}
      >
        {resetPasswordMutation.isPending ? (
          <>
            <HiOutlineArrowPath
              className="size-5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Updating password
          </>
        ) : (
          <>
            <HiOutlineLockClosed className="size-5" aria-hidden="true" />
            Update password
          </>
        )}
      </button>

      <Link href={AUTH_ROUTES.login} className={AUTH_STYLES.inlineLink}>
        Return to sign in
      </Link>
    </form>
  );
}
