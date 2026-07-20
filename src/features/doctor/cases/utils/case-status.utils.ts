import type {
  CasePriority,
  CaseStatus,
} from "@/features/cases/types/case.types";

const STATUS_LABELS: Record<CaseStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under review",
  analysis_complete: "Analysis complete",
  report_ready: "Report ready",
  archived: "Archived",
};

const STATUS_BADGE_CLASSES: Record<CaseStatus, string> = {
  draft: "border-border bg-muted text-muted-foreground dark:bg-muted/60",
  submitted:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300",
  under_review:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  analysis_complete:
    "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-300",
  report_ready:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  archived:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300",
};

const PRIORITY_BADGE_CLASSES: Record<CasePriority, string> = {
  routine:
    "border-border bg-background text-muted-foreground dark:bg-background",
  urgent:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
};

const ACTIVE_STATUS_SEQUENCE: CaseStatus[] = [
  "draft",
  "submitted",
  "under_review",
  "analysis_complete",
  "report_ready",
];

export function getCaseStatusLabel(status: CaseStatus): string {
  return STATUS_LABELS[status];
}

export function getCaseStatusBadgeClasses(status: CaseStatus): string {
  return STATUS_BADGE_CLASSES[status];
}

export function getCasePriorityBadgeClasses(priority: CasePriority): string {
  return PRIORITY_BADGE_CLASSES[priority];
}

export function getCaseProgress(status: CaseStatus): number {
  if (status === "archived") {
    return 100;
  }

  const index = ACTIVE_STATUS_SEQUENCE.indexOf(status);
  return Math.round(((index + 1) / ACTIVE_STATUS_SEQUENCE.length) * 100);
}

export function isCaseEditable(status: CaseStatus): boolean {
  return status !== "archived" && status !== "report_ready";
}
