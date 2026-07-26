import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import type { ReportClinicalSummaryData } from "../types/report.types";

interface ReportClinicalSummaryProps {
  data: ReportClinicalSummaryData;
}

const displayValue = (value: unknown): string => {
  if (value === undefined || value === null || value === "")
    return "Not recorded";
  if (value === "yes") return "Yes";
  if (value === "no") return "No";
  if (value === "unknown") return "Unknown";
  return String(value).replaceAll("_", " ");
};

export function ReportClinicalSummary({ data }: ReportClinicalSummaryProps) {
  const values = data.values;
  const items: Array<[string, string]> = [
    [
      "Maternal age",
      values.ageYears === undefined
        ? "Not recorded"
        : `${values.ageYears} years`,
    ],
    [
      "Gestational age",
      values.gestationalAgeWeeks === undefined
        ? "Not recorded"
        : `${values.gestationalAgeWeeks} weeks`,
    ],
    [
      "Pregnancy history",
      values.pregnancies === undefined
        ? "Not recorded"
        : `${values.pregnancies} pregnancies; ${values.vaginalBirths ?? 0} vaginal births; ${values.cesareanSections ?? 0} cesarean sections`,
    ],
    ["Lifestyle", `Tobacco: ${displayValue(values.tobaccoUse)}; alcohol: ${displayValue(values.alcoholUse)}; activity: ${displayValue(values.physicalActivity)}`],
    [
      "Risk factors",
      [
        values.chromosomalAbnormality,
        values.thromboembolicRisk,
        values.psychosocialRisk,
      ].every((value) => value === undefined)
        ? "Not recorded"
        : `Chromosomal abnormality: ${displayValue(values.chromosomalAbnormality)}; thromboembolic risk: ${displayValue(values.thromboembolicRisk)}; psychosocial risk: ${displayValue(values.psychosocialRisk)}`,
    ],
    [
      "Hereditary history",
      values.hereditaryHistory === undefined
        ? "Not recorded"
        : displayValue(values.hereditaryHistory),
    ],
  ];
  const notes = [
    values.pathologicalHistory,
    values.pharmacologicalHistory,
    values.clinicalNotes,
  ].flatMap((value) => Array.isArray(value) ? value : value ? [value] : []).filter((value): value is string => typeof value === "string" && Boolean(value.trim()));

  return (
    <section
      aria-labelledby="report-clinical-title"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <HiOutlineClipboardDocumentList
            aria-hidden="true"
            className="size-5"
          />
        </span>
        <div>
          <p className="text-sm font-medium text-primary">
            Immutable analysis snapshot
          </p>
          <h2
            id="report-clinical-title"
            className="text-lg font-semibold text-foreground"
          >
            Clinical summary
          </h2>
        </div>
      </div>
      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 rounded-lg border border-border bg-muted/35 p-4">
        <h3 className="text-sm font-semibold text-foreground">
          Relevant history and notes
        </h3>
        <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
          {notes.length ? (
            notes.map((note) => (
              <li key={note} className="flex gap-2">
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                />
                <span>{note}</span>
              </li>
            ))
          ) : (
            <li>No relevant notes were recorded in the analysis snapshot.</li>
          )}
        </ul>
      </div>
    </section>
  );
}
