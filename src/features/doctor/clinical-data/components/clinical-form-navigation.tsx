"use client";

import type { IconType } from "react-icons";
import {
  LuBaby,
  LuClipboardPlus,
  LuHeartPulse,
  LuPersonStanding,
  LuScanLine,
} from "react-icons/lu";
import { CLINICAL_SECTIONS } from "@/features/clinical-data/constants/clinical-sections.constants";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalFormNavigationProps {
  activeSection: ClinicalSectionId;
  sectionProgress: Record<ClinicalSectionId, number>;
  onSectionChange: (sectionId: ClinicalSectionId) => void;
}

const SECTION_ICONS: Record<ClinicalSectionId, IconType> = {
  "maternal-information": LuPersonStanding,
  "pregnancy-information": LuClipboardPlus,
  "fetal-information": LuBaby,
  "ultrasound-measurements": LuScanLine,
  "medical-history": LuHeartPulse,
};

export function ClinicalFormNavigation({
  activeSection,
  sectionProgress,
  onSectionChange,
}: ClinicalFormNavigationProps) {
  return (
    <nav
      aria-label="Clinical form sections"
      className="rounded-xl border border-border bg-card p-3 shadow-sm"
    >
      <ol className="flex gap-2 overflow-x-auto lg:flex-col">
        {CLINICAL_SECTIONS.map((section, index) => {
          const Icon = SECTION_ICONS[section.id];
          const isActive = activeSection === section.id;
          const progress = sectionProgress[section.id];

          return (
            <li key={section.id} className="min-w-64 lg:min-w-0">
              <button
                type="button"
                onClick={() => onSectionChange(section.id)}
                aria-current={isActive ? "step" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                  isActive
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background text-primary shadow-sm ring-1 ring-border">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-muted-foreground">
                    Step {index + 1}
                  </span>
                  <span className="block truncate text-sm font-semibold">
                    {section.title}
                  </span>
                </span>
                <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                  {progress}%
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
