import { formatSavedField } from "@/features/clinical-data/utils/clinical-display.utils";
import type { ClinicalDataDraftValues } from "@/features/clinical-data/types/clinical-data.types";
import type { ReportStatus } from "../types/report.types";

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
    GENERATED: "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 ",
    PROCESSING: "border-amber-500/20 bg-amber-500/10 text-amber-700 ",
    FAILED: "border-destructive/20 bg-destructive/10 text-destructive",
  };

  return classes[status];
};

/** The clinical values shown in a report. */
export function getClinicalSummaryItems(
  values: ClinicalDataDraftValues,
): Array<[string, string]> {
  const value = (key: keyof ClinicalDataDraftValues) =>
    formatSavedField(values, key);
  return [
    ["Maternal age", value("ageYears")],
    ["Gestational age", value("gestationalAgeWeeks")],
    [
      "Pregnancy history",
      `Pregnancies · ${value("pregnancies")} | Vaginal births · ${value("vaginalBirths")} | Cesarean sections · ${value("cesareanSections")}`,
    ],
    [
      "Lifestyle",
      `Tobacco · ${value("tobaccoUse")} | Alcohol · ${value("alcoholUse")} | Activity · ${value("physicalActivity")}`,
    ],
    [
      "Risk factors",
      `Chromosomal abnormality · ${value("chromosomalAbnormality")} | Thromboembolic risk · ${value("thromboembolicRisk")} | Psychosocial risk · ${value("psychosocialRisk")}`,
    ],
    ["Hereditary history", value("hereditaryHistory")],
  ];
}

export function getClinicalNotes(values: ClinicalDataDraftValues): string[] {
  const notes: string[] = [];
  if (values.pathologicalHistory?.length)
    notes.push(
      "Pathological history · " +
        formatSavedField(values, "pathologicalHistory"),
    );
  if (values.pharmacologicalHistory?.length)
    notes.push(
      "Pharmacological history · " +
        formatSavedField(values, "pharmacologicalHistory"),
    );
  if (values.clinicalNotes?.trim()) notes.push(values.clinicalNotes);
  return notes;
}
