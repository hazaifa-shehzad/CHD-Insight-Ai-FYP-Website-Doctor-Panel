"use client";

import type { IconType } from "react-icons";
import {
  LuCheck,
  LuClipboardPlus,
  LuHeartPulse,
  LuActivity,
  LuShieldAlert,
  LuFileHeart,
  LuPersonStanding,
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
  "pregnancy-history": LuClipboardPlus,
  "hemogram-results": LuActivity,
  "lifestyle-screening": LuHeartPulse,
  "risks-screening": LuShieldAlert,
  "medical-histories": LuFileHeart,
};

export function ClinicalFormNavigation({
  activeSection,
  sectionProgress,
  onSectionChange,
}: ClinicalFormNavigationProps) {
  return (
    <nav
      aria-label="Clinical form sections"
      className="rounded-xl border border-border bg-card p-3 shadow-sm sm:p-4"
    >
      <label className="block md:hidden">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Current section
        </span>
        <select
          value={activeSection}
          onChange={(event) =>
            onSectionChange(event.target.value as ClinicalSectionId)
          }
          className="min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
        >
          {CLINICAL_SECTIONS.map((section, index) => (
            <option key={section.id} value={section.id}>
              {index + 1}. {section.title} · {section.fields.some((field) => field.requiredForAnalysis) ? `${sectionProgress[section.id]}%` : "Optional"}
            </option>
          ))}
        </select>
      </label>

      <ol className="hidden gap-2 md:grid md:grid-cols-6">
        {CLINICAL_SECTIONS.map((section, index) => {
          const Icon = SECTION_ICONS[section.id];
          const isActive = activeSection === section.id;
          const progress = sectionProgress[section.id];
          const isOptional = !section.fields.some((field) => field.requiredForAnalysis);

          return (
            <li key={section.id} className="min-w-0">
              <button
                type="button"
                onClick={() => onSectionChange(section.id)}
                aria-current={isActive ? "step" : undefined}
                className={`flex h-full min-h-20 w-full items-start gap-2 rounded-lg border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 ${
                  isActive
                    ? "border-primary/40 bg-primary/10 text-foreground"
                    : "border-transparent text-muted-foreground hover:border-border hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background text-primary shadow-sm ring-1 ring-border">
                  {progress === 100 ? (
                    <LuCheck className="size-4" aria-hidden="true" />
                  ) : (
                    <Icon className="size-4" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-medium text-muted-foreground">
                    Step {index + 1}
                  </span>
                  <span className="block text-sm font-semibold leading-5">
                    {section.title}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                  {isOptional ? "Optional" : `${progress}%`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
