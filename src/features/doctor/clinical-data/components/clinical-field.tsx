"use client";

import type { UseFormReturn } from "react-hook-form";
import { LuCircleAlert } from "react-icons/lu";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalFieldDefinition } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalFieldProps {
  field: ClinicalFieldDefinition;
  form: UseFormReturn<ClinicalDataValues>;
}

const controlClassName =
  "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60";

export function ClinicalField({ field, form }: ClinicalFieldProps) {
  const fieldId = `clinical-${String(field.name)}`;
  const descriptionId = field.description
    ? `${fieldId}-description`
    : undefined;
  const error = form.formState.errors[field.name];
  const errorMessage =
    typeof error?.message === "string" ? error.message : undefined;
  const errorId = errorMessage ? `${fieldId}-error` : undefined;
  const describedBy =
    [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const registration = form.register(field.name, {
    setValueAs:
      field.type === "number"
        ? (value: unknown) => {
            if (value === "" || value === null || value === undefined) {
              return undefined;
            }

            const parsedValue = Number(value);
            return Number.isFinite(parsedValue) ? parsedValue : value;
          }
        : undefined,
  });

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <label
          className="text-sm font-medium text-foreground"
          htmlFor={fieldId}
        >
          {field.label}
          {field.required ? (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
        {field.type === "number" && field.unit ? (
          <span className="text-xs font-medium text-muted-foreground">
            {field.unit}
          </span>
        ) : null}
      </div>

      {field.type === "select" ? (
        <select
          id={fieldId}
          className={controlClassName}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={describedBy}
          disabled={field.disabled}
          {...registration}
        >
          <option value="">Select an option</option>
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : null}

      {field.type === "number" ? (
        <input
          id={fieldId}
          type="number"
          inputMode="decimal"
          className={controlClassName}
          min={field.min}
          max={field.max}
          step={field.step}
          placeholder={field.placeholder}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={describedBy}
          disabled={field.disabled}
          {...registration}
        />
      ) : null}

      {field.type === "textarea" ? (
        <textarea
          id={fieldId}
          className={`${controlClassName} resize-y py-3`}
          rows={field.rows ?? 3}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={describedBy}
          disabled={field.disabled}
          {...registration}
        />
      ) : null}

      {field.description ? (
        <p
          id={descriptionId}
          className="text-xs leading-5 text-muted-foreground"
        >
          {field.description}
        </p>
      ) : null}

      {errorMessage ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-xs font-medium text-destructive"
          role="alert"
        >
          <LuCircleAlert
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
