"use client";
import { choiceStyles } from "@/components/ui/field-styles";
import {
  CLINICAL_FIELD_SCHEMA,
  ELIGIBILITY_LABELS,
} from "../constants/clinical-fields.constants";
import type {
  ClinicalEligibility,
  ClinicalDataRecord,
} from "../types/clinical-data.types";
import {
  formatClinicalValue,
  formatSavedField,
} from "../utils/clinical-display.utils";
import { useClinicalData } from "../hooks/use-clinical-data";

const keys = Object.keys(ELIGIBILITY_LABELS) as (keyof ClinicalEligibility)[];

export function ClinicalEligibilityFields({
  value,
  onChange,
}: {
  value: ClinicalEligibility;
  onChange: (next: ClinicalEligibility) => void;
}) {
  return (
    <section className="mt-6 space-y-4 border-t border-border pt-5">
      <h3 className="text-base font-semibold">Eligibility confirmations</h3>
      <p className="text-sm text-muted-foreground">
        Record each answer before review. Both answers must be Yes for analysis.
        These answers are separate from research consent and analysis
        acknowledgements.
      </p>
      {keys.map((key) => (
        <fieldset key={key}>
          <legend className="mb-2 text-sm font-semibold">
            {ELIGIBILITY_LABELS[key]}
          </legend>
          <div className={choiceStyles.row}>
            {[true, false, null].map((answer) => (
              <label
                key={String(answer)}
                className={
                  choiceStyles.item +
                  " " +
                  (answer === null ? choiceStyles.onQuiet : choiceStyles.on)
                }
              >
                <input
                  type="radio"
                  className={choiceStyles.input}
                  name={key}
                  value={String(answer)}
                  checked={value[key] === answer}
                  onChange={() => onChange({ ...value, [key]: answer })}
                />
                {formatClinicalValue(answer)}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </section>
  );
}

export function SavedClinicalSummary({
  record,
}: {
  record: ClinicalDataRecord | null;
}) {
  if (!record)
    return (
      <p className="text-sm text-muted-foreground">
        No clinical record saved yet.
      </p>
    );
  return (
    <div className="space-y-1 text-sm text-muted-foreground">
      <p className="font-semibold text-foreground">
        {record.status === "complete" ? "Completed form" : "Saved draft"}
      </p>
      <p>Required form fields · {record.completionPercentage}%</p>
      <p>
        Model-related fields recorded ·{" "}
        {Number(record.modelFieldCoveragePercentage.toFixed(1))}%
      </p>
      {keys.map((key) => (
        <p key={key}>
          {ELIGIBILITY_LABELS[key]} ·{" "}
          {formatClinicalValue(record.eligibility[key])}
        </p>
      ))}
      <p className="pt-1">
        Form completion does not grant research approval or confirm analysis
        readiness.
      </p>
    </div>
  );
}

export function SavedClinicalReview({ caseId }: { caseId: string }) {
  const query = useClinicalData(caseId);
  const record = query.data?.data;
  return (
    <section className="my-4 space-y-3 rounded-xl border border-border bg-card p-5">
      <h2 className="text-lg font-semibold">Saved clinical form</h2>
      {query.isPending ? (
        "Loading clinical form…"
      ) : query.isError ? (
        <p role="alert">Saved clinical information is unavailable.</p>
      ) : (
        <>
          <SavedClinicalSummary record={query.data.data} />
          {record && (
            <details className="mt-3">
              <summary className="cursor-pointer font-medium text-primary">
                Review saved observations and notes
              </summary>
              <dl className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
                {CLINICAL_FIELD_SCHEMA.map((field) => (
                  <div className="min-w-0" key={field.key}>
                    <dt className="text-muted-foreground">{field.label}</dt>
                    <dd className="whitespace-pre-wrap wrap-anywhere">
                      {formatSavedField(record.values, field.key)}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </>
      )}
    </section>
  );
}
