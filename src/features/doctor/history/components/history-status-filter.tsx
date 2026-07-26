"use client";

import type { CaseStatus } from "@/features/doctor/history/types/history.types";
import { isCaseStatus } from "@/features/doctor/history/utils/history-query.utils";

interface HistoryStatusFilterProps { value: CaseStatus | "all"; onChange: (value: CaseStatus | "all") => void }
const options: ReadonlyArray<{ value: CaseStatus | "all"; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "draft", label: "Draft" },
  { value: "ready_for_analysis", label: "Ready for Analysis" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "archived", label: "Archived" },
];

export function HistoryStatusFilter({ value, onChange }: HistoryStatusFilterProps) {
  return (
    <div>
      <label htmlFor="history-status" className="sr-only">Filter by status</label>
      <select
        id="history-status"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          onChange(next === "all" || isCaseStatus(next) ? next : "all");
        }}
        className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/30"
      >
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}
