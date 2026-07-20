"use client";

import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
} from "react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";

import { AUTH_STYLES } from "@/auth/constants/auth.constants";

interface PasswordInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    { id, label, error, hint, className, disabled, ...inputProps },
    ref,
  ) {
    const [isVisible, setIsVisible] = useState(false);
    const hintId = hint ? `${id}-hint` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
    const inputClassName = [AUTH_STYLES.field, "pr-11", className]
      .filter(Boolean)
      .join(" ");

    return (
      <div className="space-y-2">
        <label className={AUTH_STYLES.label} htmlFor={id}>
          {label}
        </label>

        <div className="relative">
          <input
            {...inputProps}
            ref={ref}
            id={id}
            type={isVisible ? "text" : "password"}
            className={inputClassName}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => setIsVisible((current) => !current)}
            disabled={disabled}
            aria-label={isVisible ? "Hide password" : "Show password"}
            aria-pressed={isVisible}
          >
            {isVisible ? (
              <HiOutlineEyeSlash className="size-5" aria-hidden="true" />
            ) : (
              <HiOutlineEye className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {hint ? (
          <p id={hintId} className="text-xs leading-5 text-muted-foreground">
            {hint}
          </p>
        ) : null}

        {error ? (
          <p id={errorId} className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
