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
  draft: "border-border bg-muted text-muted-foreground ",
  ready_for_analysis:
    "border-sky-200 bg-sky-50 text-sky-700   ",
  processing:
    "border-amber-200 bg-amber-50 text-amber-800   ",
  completed:
    "border-emerald-200 bg-emerald-50 text-emerald-800   ",
  failed:
    "border-destructive/20 bg-destructive/10 text-destructive",
  archived:
    "border-slate-200 bg-slate-100 text-slate-700   ",
};

const PRIORITY_BADGE_CLASSES: Record<CasePriority, string> = {
  routine:
    "border-border bg-background text-muted-foreground ",
  urgent:
    "border-rose-200 bg-rose-50 text-rose-700   ",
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
