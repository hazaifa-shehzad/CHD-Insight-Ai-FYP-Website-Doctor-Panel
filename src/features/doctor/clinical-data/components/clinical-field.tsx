"use client";

import { useState } from "react";
import { parseObservation } from "../utils/number-limits";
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
      [field.description ? `${id}-note` : "", errorMessage ? `${id}-error` : ""]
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
      {field.requiredForCompletion ? (
        <span aria-hidden="true" className="ml-1 text-destructive">
          *
        </span>
      ) : null}
    </>
  );
  const labelClassName = "block text-[0.9375rem] font-semibold text-foreground";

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
      {field.inputType === "number" || field.inputType === "number-array" ? (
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
            setValueAs: (value: unknown) => (value === "" ? null : value),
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
  const { field: control } = useController({
    name: field.key,
    control: form.control,
  });
  const value = control.value;
  const ordered = field.inputType === "number-array";
  const items = Array.isArray(value) && value.length ? value : [value];
  function update(index: number, next: number | null) {
    if (!ordered || !Array.isArray(value)) control.onChange(next);
    else if (!value.length) control.onChange([next]);
    else control.onChange(value.map((v, i) => (index === i ? next : v)));
  }
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div
          className="flex items-center gap-2"
          key={String(Array.isArray(value)) + "-" + index}
        >
          {items.length > 1 && (
            <span className="text-sm text-muted-foreground">{index + 1}</span>
          )}
          <input
            id={index ? ids.id + "-" + index : ids.id}
            type="text"
            inputMode={ordered ? "decimal" : "numeric"}
            defaultValue={
              typeof item === "number" && Number.isFinite(item) ? item : ""
            }
            aria-label={
              index ? field.label + " observation " + (index + 1) : field.label
            }
            aria-required={!index && field.requiredForCompletion}
            aria-describedby={ids.describedBy}
            aria-invalid={ids.invalid}
            className={`h-12 ${controlStyles}`}
            onBlur={control.onBlur}
            onFocus={(event) => {
              // Unreadable text is not kept when the section is left. Coming back to
              // the empty box means missing, so it must not stay invalid unseen.
              if (!event.target.value && typeof item === "number")
                update(index, null);
            }}
            onChange={(event) => {
              update(index, parseObservation(event.target.value));
            }}
          />
        </div>
      ))}
      {ordered && (
        <div className="flex flex-wrap gap-3 text-sm font-medium text-primary">
          {items.length < (field.maximumItems ?? 1) && (
            <button
              type="button"
              aria-label={"Add observation for " + field.label}
              onClick={() =>
                control.onChange([
                  ...items.map((n) => (typeof n === "number" ? n : null)),
                  null,
                ])
              }
            >
              + Add observation
            </button>
          )}
          {items.length > 1 && (
            <button
              type="button"
              onClick={() => control.onChange(items.slice(0, -1))}
            >
              Remove last
            </button>
          )}
          {Array.isArray(value) && value.length > 0 && (
            <button type="button" onClick={() => control.onChange(null)}>
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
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
  // The contract does not verify what the numeric source codes mean, and forbids
  // offering physical activity code 3. A code already on the record stays visible.
  const savedValue = form.formState.defaultValues?.[field.key];
  const options = field.allowedOptions?.filter(
    ({ value }) =>
      typeof value !== "number" ||
      value === controlled.value ||
      value === savedValue,
  );

  return (
    <div
      aria-describedby={ids.describedBy}
      aria-labelledby={ids.labelId}
      className={
        choiceStyles.row + " h-auto min-h-12 flex-wrap [&>label]:min-h-10"
      }
      id={ids.id}
      role="radiogroup"
      tabIndex={-1}
    >
      {options?.map(({ value, label }) => (
        <label
          className={`${choiceStyles.item} ${value === NOT_RECORDED ? choiceStyles.onQuiet : choiceStyles.on}`}
          key={value}
        >
          <input
            checked={(controlled.value ?? NOT_RECORDED) === value}
            className={choiceStyles.input}
            name={ids.id}
            onBlur={controlled.onBlur}
            onChange={() =>
              controlled.onChange(value === NOT_RECORDED ? null : value)
            }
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
  const [filter, setFilter] = useState("");
  const chosen = Array.isArray(controlled.value)
    ? controlled.value.filter(
        (entry): entry is string => typeof entry === "string",
      )
    : [];
  const unknown = chosen.filter(
    (key) => !field.allowedOptions?.some((option) => option.value === key),
  );
  const atLimit = chosen.length >= (field.maximumItems ?? 0);
  const options = field.allowedOptions?.map(({ value, label }) => {
    if (typeof value !== "string") return null;
    const isOn = chosen.includes(value);
    if (!isOn && !label.toLowerCase().includes(filter.trim().toLowerCase()))
      return null;
    const Icon = isOn ? LuCheck : LuPlus;

    return (
      <button
        aria-pressed={isOn}
        disabled={
          atLimit && !isOn && value !== "none" && !chosen.includes("none")
        }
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
      <p className="w-full text-sm text-muted-foreground">
        {chosen.length} of {field.maximumItems} selected. Leave empty if
        unknown.
      </p>
      {chosen.length > 0 && (
        <p className="w-full text-sm wrap-anywhere">
          {chosen
            .map(
              (key) =>
                field.allowedOptions?.find((o) => o.value === key)?.label ??
                key,
            )
            .join(", ")}
        </p>
      )}
      <input
        type="search"
        className={controlStyles + " h-11"}
        aria-label={"Filter " + field.label}
        placeholder="Filter options"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {unknown.map((key) => (
        <button
          key={key}
          type="button"
          className="text-sm text-destructive"
          onClick={() => controlled.onChange(chosen.filter((v) => v !== key))}
        >
          Remove unavailable term · {key}
        </button>
      ))}
      <div className="flex max-h-60 w-full flex-wrap gap-2 overflow-y-auto p-1">
        {options}
      </div>
    </div>
  );
}
