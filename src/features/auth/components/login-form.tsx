"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { HiOutlineArrowPath, HiOutlineArrowRight } from "react-icons/hi2";

import {
  AUTH_ROUTES,
  AUTH_STYLES,
} from "@/auth/constants/auth.constants";
import { useLogin } from "@/auth/hooks/use-login";
import {
  loginSchema,
  type LoginFormValues,
} from "@/auth/schemas/login.schema";
import { getAuthErrorMessage } from "@/auth/utils/get-auth-error-message";
import { PasswordInput } from "@/auth/components/password-input";

interface LoginFormProps {
  redirectTo?: string;
}

export function LoginForm({ redirectTo }: LoginFormProps) {
  const loginMutation = useLogin({ redirectTo });
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = handleSubmit((values) => loginMutation.mutate(values));

  const requestError = loginMutation.error
    ? getAuthErrorMessage(loginMutation.error)
    : null;

  return (
    <form
      className="space-y-5 short:space-y-3"
      method="post"
      onSubmit={onSubmit}
      noValidate
    >
      {requestError ? (
        <div className={AUTH_STYLES.error} role="alert" aria-live="polite">
          {requestError}
        </div>
      ) : null}

      <div className="space-y-2">
        <label className={AUTH_STYLES.label} htmlFor="login-email">
          Work email
        </label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          className={AUTH_STYLES.field}
          placeholder="doctor@hospital.org"
          disabled={loginMutation.isPending || loginMutation.isSuccess}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-error" : undefined}
          {...register("email")}
        />
        {errors.email ? (
          <p
            id="login-email-error"
            className="text-sm text-destructive"
            role="alert"
          >
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <PasswordInput
        id="login-password"
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        disabled={loginMutation.isPending || loginMutation.isSuccess}
        error={errors.password?.message}
        {...register("password")}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className={AUTH_STYLES.checkbox}
            disabled={loginMutation.isPending || loginMutation.isSuccess}
            {...register("rememberMe")}
          />
          Keep me signed in on this device
        </label>

        <Link
          href={AUTH_ROUTES.forgotPassword}
          className={AUTH_STYLES.inlineLink}
        >
          Forgot password?
        </Link>
      </div>

      <button
        type="submit"
        className={AUTH_STYLES.primaryButton}
        disabled={loginMutation.isPending || loginMutation.isSuccess}
      >
        {loginMutation.isPending ? (
          <>
            <HiOutlineArrowPath
              className="size-5 animate-spin motion-reduce:animate-none"
              aria-hidden="true"
            />
            Signing in
          </>
        ) : (
          <>
            Sign in securely
            <HiOutlineArrowRight className="size-5" aria-hidden="true" />
          </>
        )}
      </button>

      <p className="text-center text-xs leading-5 text-muted-foreground">
        Access is limited to authorized doctors.
      </p>
    </form>
  );
}
