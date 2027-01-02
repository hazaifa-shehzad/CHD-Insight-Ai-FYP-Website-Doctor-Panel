"use client";

import { CLINICAL_LABEL_OPTIONS } from "@/features/doctor/feedback/constants/feedback.constants";
import type { ClinicalLabel } from "@/features/doctor/feedback/types/feedback.types";

interface ClinicalLabelFieldProps {
  value: ClinicalLabel | "";
  onChange: (value: ClinicalLabel | "") => void;
  disabled?: boolean;
  error?: string;
}

export function ClinicalLabelField({ value, onChange, disabled = false, error }: ClinicalLabelFieldProps) {
  return (
    <div className="space-y-2">
      <label htmlFor="clinical-label" className="text-sm font-semibold text-foreground">
        Your clinical label <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <select
        id="clinical-label"
        value={value}
        onChange={(event) => onChange(event.target.value as ClinicalLabel | "")}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "clinical-label-error" : "clinical-label-help"}
        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="">Not specified</option>
        {CLINICAL_LABEL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <p id="clinical-label-help" className="text-sm text-muted-foreground">
        Your own assessment. It is not recorded as a confirmed diagnosis and does not change the AI result.
      </p>
      {error ? <p id="clinical-label-error" role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
