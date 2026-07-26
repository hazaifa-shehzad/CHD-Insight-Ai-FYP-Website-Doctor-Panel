import type {
  CasePriority,
  CaseStatus,
} from "@/features/cases/types/case.types";

const STATUS_LABELS: Record<CaseStatus, string> = {
  draft: "Draft",
  ready_for_analysis: "Ready for Analysis",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
  archived: "Archived",
};

const STATUS_BADGE_CLASSES: Record<CaseStatus, string> = {
  draft: "border-border bg-muted text-muted-foreground dark:bg-muted/60",
  ready_for_analysis:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-300",
  processing:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  completed:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  failed:
    "border-destructive/20 bg-destructive/10 text-destructive",
  archived:
    "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300",
};

const PRIORITY_BADGE_CLASSES: Record<CasePriority, string> = {
  routine:
    "border-border bg-background text-muted-foreground dark:bg-background",
  urgent:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300",
};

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
  const progress: Record<CaseStatus, number> = {
    draft: 10,
    ready_for_analysis: 40,
    processing: 70,
    completed: 100,
    failed: 70,
    archived: 100,
  };
  return progress[status];
}
