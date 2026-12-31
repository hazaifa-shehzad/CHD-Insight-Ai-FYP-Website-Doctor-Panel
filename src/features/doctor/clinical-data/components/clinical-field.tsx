"use client";

import type { UseFormReturn } from "react-hook-form";
import { useController } from "react-hook-form";
import { LuCheck, LuCircleAlert, LuPlus } from "react-icons/lu";

import { choiceStyles, controlStyles } from "@/components/ui/field-styles";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalFieldDefinition } from "@/features/clinical-data/types/clinical-field.types";
import { toggleHistorySelection } from "@/features/clinical-data/utils/history-selection.utils";

interface ClinicalFieldProps {
  field: ClinicalFieldDefinition;
  form: UseFormReturn<ClinicalDataValues>;
}

interface FieldIds {
  id: string;
  labelId: string;
  describedBy?: string;
  invalid: boolean;
}

/** One clinical input. The schema decides which kind it is. */
export function ClinicalField({ field, form }: ClinicalFieldProps) {
  const id = `clinical-${String(field.key)}`;
  const message = form.formState.errors[field.key]?.message;
  const errorMessage = typeof message === "string" ? message : undefined;
  const ids: FieldIds = {
    id,
    labelId: `${id}-label`,
    describedBy:
      [
        field.description ? `${id}-note` : "",
        errorMessage ? `${id}-error` : "",
      ]
        .filter(Boolean)
        .join(" ") || undefined,
    invalid: Boolean(errorMessage),
  };
  const isGroup =
    field.inputType === "select" || field.inputType === "multiselect";
  const isWide =
    field.inputType === "multiselect" ||
    field.inputType === "textarea" ||
    (field.allowedOptions?.length ?? 0) > 3;
  const labelText = (
    <>
      {field.label}
      {field.requiredForAnalysis ? (
        <span aria-hidden="true" className="ml-1 text-destructive">
          *
        </span>
      ) : null}
    </>
  );
  const labelClassName =
    "block text-[0.9375rem] font-semibold text-foreground";

  return (
    <div
      className={`grid min-w-0 content-start gap-2 ${isWide ? "md:col-span-2" : ""}`}
    >
      {isGroup ? (
        <span className={labelClassName} id={ids.labelId}>
          {labelText}
        </span>
      ) : (
        <label className={labelClassName} htmlFor={id}>
          {labelText}
        </label>
      )}
      {field.inputType === "number" ? (
        <NumberInput field={field} form={form} ids={ids} />
      ) : null}
      {field.inputType === "select" ? (
        <ChoiceRow field={field} form={form} ids={ids} />
      ) : null}
      {field.inputType === "multiselect" ? (
        <HistoryOptions field={field} form={form} ids={ids} />
      ) : null}
      {field.inputType === "textarea" ? (
        <textarea
          aria-describedby={ids.describedBy}
          aria-invalid={ids.invalid}
          className={`min-h-28 resize-y py-3 leading-6 ${controlStyles}`}
          id={id}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          rows={field.rows ?? 3}
          {...form.register(field.key, {
            setValueAs: (value: unknown) => (value === "" ? undefined : value),
          })}
        />
      ) : null}
      {field.description ? (
        <p
          className="text-sm leading-6 text-muted-foreground"
          id={`${id}-note`}
        >
          {field.description}
        </p>
      ) : null}
      {errorMessage ? (
        <p
          className="flex items-start gap-1.5 text-sm font-medium text-destructive"
          id={`${id}-error`}
          role="alert"
        >
          <LuCircleAlert
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0"
          />
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

function NumberInput({
  field,
  form,
  ids,
}: ClinicalFieldProps & { ids: FieldIds }) {
  return (
    <span className="relative block">
      <input
        aria-describedby={ids.describedBy}
        aria-invalid={ids.invalid}
        aria-required={field.requiredForAnalysis}
        className={`h-12 appearance-none [-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none ${field.unit ? "pr-20" : ""} ${controlStyles}`}
        id={ids.id}
        inputMode="decimal"
        max={field.maximum}
        min={field.minimum}
        placeholder={field.placeholder}
        step={field.step}
        type="number"
        {...form.register(field.key, {
          setValueAs: (value: unknown) =>
            value === "" || value === undefined || value === null
              ? undefined
              : Number(value),
        })}
      />
      {field.unit ? (
        <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-muted-foreground">
          {field.unit}
        </span>
      ) : null}
    </span>
  );
}

const NOT_RECORDED = "not_recorded";

/** Every answer in view. Nothing chosen yet means the same as not recorded. */
function ChoiceRow({
  field,
  form,
  ids,
}: ClinicalFieldProps & { ids: FieldIds }) {
  const { field: controlled } = useController({
    name: field.key,
    control: form.control,
  });

  return (
    <div
      aria-describedby={ids.describedBy}
      aria-labelledby={ids.labelId}
      className={choiceStyles.row}
      id={ids.id}
      role="radiogroup"
      tabIndex={-1}
    >
      {field.allowedOptions?.map(({ value, label }) => (
        <label className={`${choiceStyles.item} ${value === NOT_RECORDED ? choiceStyles.onQuiet : choiceStyles.on}`} key={value}>
          <input
            checked={(controlled.value || NOT_RECORDED) === value}
            className={choiceStyles.input}
            name={ids.id}
            onBlur={controlled.onBlur}
            onChange={() => controlled.onChange(value)}
            type="radio"
            value={value}
          />
          {label}
        </label>
      ))}
    </div>
  );
}

function HistoryOptions({
  field,
  form,
  ids,
}: ClinicalFieldProps & { ids: FieldIds }) {
  const { field: controlled } = useController({
    name: field.key,
    control: form.control,
  });
  const chosen = Array.isArray(controlled.value) ? controlled.value : [];
  const options = field.allowedOptions?.map(({ value, label }) => {
    const isOn = chosen.includes(value);
    const Icon = isOn ? LuCheck : LuPlus;

    return (
      <button
        aria-pressed={isOn}
        className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 text-left text-[0.9375rem] font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 ${
          isOn
            ? "border-primary bg-primary text-primary-foreground"
            : "border-input bg-card text-foreground hover:bg-muted"
        }`}
        key={value}
        onClick={() =>
          controlled.onChange(toggleHistorySelection(chosen, value))
        }
        type="button"
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </button>
    );
  });

  return (
    <div
      aria-describedby={ids.describedBy}
      aria-labelledby={ids.labelId}
      className="flex flex-wrap gap-2"
      id={ids.id}
      role="group"
      tabIndex={-1}
    >
      {options}
    </div>
  );
}
