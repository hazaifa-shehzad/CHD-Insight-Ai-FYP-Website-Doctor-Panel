import { LuCheck, LuClock3 } from "react-icons/lu";
import { CLINICAL_SECTIONS } from "@/features/clinical-data/constants/clinical-sections.constants";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalDataSummaryProps {
  progress: number;
  sectionProgress: Record<ClinicalSectionId, number>;
  lastSavedAt?: string;
}

export function ClinicalDataSummary({
  progress,
  sectionProgress,
  lastSavedAt,
}: ClinicalDataSummaryProps) {
  return (
    <aside
      className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-label="Clinical form summary"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-foreground">
            Form readiness
          </h2>
          <span className="text-sm font-semibold tabular-nums text-primary">
            {progress}%
          </span>
        </div>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Progress is based on fields required by the current clinical input
          schema.
        </p>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        {CLINICAL_SECTIONS.map((section) => {
          const isComplete = sectionProgress[section.id] === 100;
          return (
            <div
              key={section.id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="truncate text-muted-foreground">
                {section.title}
              </span>
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                {isComplete ? (
                  <LuCheck
                    className="size-3.5 text-primary"
                    aria-hidden="true"
                  />
                ) : null}
                {sectionProgress[section.id]}%
              </span>
            </div>
          );
        })}
      </div>

      {lastSavedAt ? (
        <p className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <LuClock3 className="size-3.5" aria-hidden="true" />
          Last saved{" "}
          {new Intl.DateTimeFormat("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(new Date(lastSavedAt))}
        </p>
      ) : null}
    </aside>
  );
}
