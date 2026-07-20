"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowPath,
  HiOutlineEnvelope,
} from "react-icons/hi2";

import {
  AUTH_MESSAGES,
  AUTH_ROUTES,
  AUTH_STYLES,
} from "@/auth/constants/auth.constants";
import { useForgotPassword } from "@/auth/hooks/use-forgot-password";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/auth/schemas/forgot-password.schema";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";

export function ForgotPasswordForm() {
  const forgotPasswordMutation = useForgotPassword();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    forgotPasswordMutation.mutate(values);
  });

  const startOver = () => {
    forgotPasswordMutation.reset();
    reset();
  };

  if (forgotPasswordMutation.isSuccess) {
    return (
      <div className="space-y-5" aria-live="polite">
        <div className="border border-primary/25 bg-primary/10 p-5">
          <span className="inline-flex size-10 items-center justify-center bg-background text-primary shadow-sm ring-1 ring-border">
            <HiOutlineEnvelope className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold">Check your inbox</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {AUTH_MESSAGES.forgotPasswordSuccess}
          </p>
          {forgotPasswordMutation.variables?.email ? (
            <p className="mt-3 break-all text-sm font-medium text-foreground">
              {forgotPasswordMutation.variables.email}
            </p>
          ) : null}
        </div>

        <button
          type="button"
          className={`${AUTH_STYLES.secondaryButton} w-full`}
          onClick={startOver}
        >
          Use a different email
        </button>

        <Link
          href={AUTH_ROUTES.login}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <HiOutlineArrowLeft className="size-4" aria-hidden="true" />
          Back to sign in
        </Link>
      </div>
    );
  }

  const requestError = forgotPasswordMutation.error
    ? getAuthErrorMessage(forgotPasswordMutation.error)
    : null;

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      {requestError ? (
        <div className={AUTH_STYLES.error} role="alert" aria-live="polite">
          {requestError}
        </div>
      ) : null}

      <div className="space-y-2">
        <label className={AUTH_STYLES.label} htmlFor="forgot-email">
          Work email
        </label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          className={AUTH_STYLES.field}
          placeholder="doctor@hospital.org"
          disabled={forgotPasswordMutation.isPending}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "forgot-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p
            id="forgot-email-error"
            className="text-sm text-destructive"
            role="alert"
          >
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        className={AUTH_STYLES.primaryButton}
        disabled={forgotPasswordMutation.isPending}
      >
        {forgotPasswordMutation.isPending ? (
          <>
            <HiOutlineArrowPath
              className="size-5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Sending instructions
          </>
        ) : (
          <>
            <HiOutlineEnvelope className="size-5" aria-hidden="true" />
            Send reset instructions
          </>
        )}
      </button>

      <Link
        href={AUTH_ROUTES.login}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <HiOutlineArrowLeft className="size-4" aria-hidden="true" />
        Back to sign in
      </Link>
    </form>
  );
}
