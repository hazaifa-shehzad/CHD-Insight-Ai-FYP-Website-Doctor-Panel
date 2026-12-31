import { formatClinicalValue } from "@/features/clinical-data/utils/clinical-display.utils";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
import type {
  ReportStatus,
} from "../types/report.types";

export const formatReportDate = (isoDate: string | null): string =>
  isoDate
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(isoDate))
    : "Not generated yet";

export const formatReportStudyDate = (date: string): string =>
  new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

export const getReportStatusLabel = (status: ReportStatus): string => {
  const labels: Record<ReportStatus, string> = {
    GENERATED: "Generated",
    PROCESSING: "Processing",
    FAILED: "Failed",
  };

  return labels[status];
};

export const getReportStatusClassName = (status: ReportStatus): string => {
  const classes: Record<ReportStatus, string> = {
    GENERATED:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 ",
    PROCESSING:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 ",
    FAILED: "border-destructive/20 bg-destructive/10 text-destructive",
  };

  return classes[status];
};

/** The clinical values shown in a report. */
export function getClinicalSummaryItems(
  values: ClinicalDataDraftValues,
): Array<[string, string]> {
  return [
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
    ["Lifestyle", `Tobacco: ${formatClinicalValue(values.tobaccoUse)}; alcohol: ${formatClinicalValue(values.alcoholUse)}; activity: ${formatClinicalValue(values.physicalActivity)}`],
    [
      "Risk factors",
      [
        values.chromosomalAbnormality,
        values.thromboembolicRisk,
        values.psychosocialRisk,
      ].every((value) => value === undefined)
        ? "Not recorded"
        : `Chromosomal abnormality: ${formatClinicalValue(values.chromosomalAbnormality)}; thromboembolic risk: ${formatClinicalValue(values.thromboembolicRisk)}; psychosocial risk: ${formatClinicalValue(values.psychosocialRisk)}`,
    ],
    [
      "Hereditary history",
      values.hereditaryHistory === undefined
        ? "Not recorded"
        : formatClinicalValue(values.hereditaryHistory),
    ],
  ];
}

export function getClinicalNotes(values: ClinicalDataDraftValues): string[] {
  return [
    values.pathologicalHistory,
    values.pharmacologicalHistory,
    values.clinicalNotes,
  ].flatMap((value) => Array.isArray(value) ? value : value ? [value] : []).filter((value): value is string => typeof value === "string" && Boolean(value.trim()))
    .filter((value) => value !== "none_recorded")
    .map((value) => formatClinicalValue(value));
}
