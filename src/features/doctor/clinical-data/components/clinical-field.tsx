"use client";

import type { UseFormReturn } from "react-hook-form";
import { useController } from "react-hook-form";
import { LuCircleAlert, LuX } from "react-icons/lu";
import type { ClinicalDataValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ClinicalFieldDefinition } from "@/features/clinical-data/types/clinical-field.types";
import { toggleHistorySelection } from "@/features/clinical-data/utils/history-selection.utils";

const controlClassName = "min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 aria-[invalid=true]:border-destructive disabled:cursor-not-allowed disabled:bg-muted/60";

export function ClinicalField({ field, form }: { field: ClinicalFieldDefinition; form: UseFormReturn<ClinicalDataValues> }) {
  const fieldId = `clinical-${String(field.key)}`;
  const error = form.formState.errors[field.key];
  const errorMessage = typeof error?.message === "string" ? error.message : undefined;
  const { field: controlled } = useController({ name: field.key, control: form.control });
  const currentValues = Array.isArray(controlled.value) ? controlled.value : [];
  const toggleValue = (value: string) => controlled.onChange(toggleHistorySelection(currentValues, value));
  const registration = form.register(field.key, { setValueAs: (value: unknown) => value === "" ? undefined : field.inputType === "number" ? Number(value) : value });

  return <div className="space-y-2">
    <div className="flex items-start justify-between gap-3"><label className="text-sm font-medium text-foreground" htmlFor={fieldId}>{field.label}{field.requiredForAnalysis ? <span className="ml-1 text-destructive" aria-hidden="true">*</span> : null}</label>{field.unit ? <span className="text-xs font-medium text-muted-foreground">{field.unit}</span> : null}</div>
    {field.inputType === "multiselect" ? <div className="space-y-2"><div className="flex flex-wrap gap-2">{currentValues.map((value) => <span key={value} className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{field.allowedOptions?.find((option) => option.value === value)?.label ?? value}<button type="button" onClick={() => toggleValue(value)} className="rounded-full hover:bg-primary/20" aria-label={`Remove ${value}`}><LuX className="size-3" /></button></span>)}</div><div id={fieldId} className="flex flex-wrap gap-2" role="group" aria-label={field.label}>{field.allowedOptions?.map((option) => <button type="button" key={option.value} onClick={() => toggleValue(option.value)} aria-pressed={currentValues.includes(option.value)} className={`rounded-lg border px-3 py-2 text-sm transition ${currentValues.includes(option.value) ? "border-primary bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground hover:bg-muted"}`}>{option.label}</button>)}</div></div> : null}
    {field.inputType === "select" ? <select id={fieldId} className={controlClassName} aria-invalid={Boolean(errorMessage)} {...registration}><option value="">Not recorded</option>{field.allowedOptions?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : null}
    {field.inputType === "number" ? <input id={fieldId} type="number" inputMode="decimal" className={controlClassName} min={field.minimum} max={field.maximum} step={field.step} placeholder={field.placeholder} aria-invalid={Boolean(errorMessage)} {...registration} /> : null}
    {field.inputType === "textarea" ? <textarea id={fieldId} className={`${controlClassName} resize-y py-3`} rows={field.rows ?? 3} maxLength={field.maxLength} placeholder={field.placeholder} aria-invalid={Boolean(errorMessage)} {...registration} /> : null}
    {field.description ? <p className="text-xs leading-5 text-muted-foreground">{field.description}</p> : null}
    {errorMessage ? <p className="flex items-start gap-1.5 text-xs font-medium text-destructive" role="alert"><LuCircleAlert className="mt-0.5 size-3.5 shrink-0" />{errorMessage}</p> : null}
  </div>;
}
