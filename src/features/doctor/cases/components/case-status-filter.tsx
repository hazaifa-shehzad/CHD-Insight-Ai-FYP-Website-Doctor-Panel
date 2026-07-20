import { CASE_STATUS_OPTIONS } from "@/features/cases/constants/case.constants";
import type { CaseStatus } from "@/features/cases/types/case.types";

interface CaseStatusFilterProps {
  value: CaseStatus | "all";
  onChange: (value: CaseStatus | "all") => void;
  disabled?: boolean;
}

export function CaseStatusFilter({
  value,
  onChange,
  disabled = false,
}: CaseStatusFilterProps) {
  return (
    <label className="grid gap-1.5 text-sm font-medium text-foreground">
      <span className="sr-only">Filter by status</span>
      <select
        className="h-11 min-w-44 rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as CaseStatus | "all")}
        value={value}
      >
        {CASE_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
