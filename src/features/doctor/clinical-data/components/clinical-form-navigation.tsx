"use client";

import { LuCheck } from "react-icons/lu";
import { controlStyles } from "@/components/ui/field-styles";
import { CLINICAL_SECTIONS } from "@/features/clinical-data/constants/clinical-sections.constants";
import type { SectionStatus } from "@/features/clinical-data/utils/calculate-form-progress";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalFormNavigationProps {
  activeSection: ClinicalSectionId;
  sectionStatus: Record<ClinicalSectionId, SectionStatus>;
  onSectionChange: (sectionId: ClinicalSectionId) => void;
}

const describe = ({ requiredLeft, required, filled, total, invalid }: SectionStatus) => {
  if (invalid > 0) return `${invalid} to correct`;
  if (requiredLeft > 0) return `${requiredLeft} required left`;
  if (required > 0) return `Required done, ${filled} of ${total} filled`;
  return filled > 0 ? `${filled} of ${total} filled` : "Optional";
};

/** The parts of this one step. Not numbered: the case steps above are. */
export function ClinicalFormNavigation({
  activeSection,
  sectionStatus,
  onSectionChange,
}: ClinicalFormNavigationProps) {
  return (
    <nav aria-label="Clinical form sections">
      <label className="block xl:hidden">
        <span className="mb-2 block text-[0.9375rem] font-semibold text-foreground">
          Section
        </span>
        <select
          value={activeSection}
          onChange={(event) =>
            onSectionChange(event.target.value as ClinicalSectionId)
          }
          className={`h-12 font-semibold ${controlStyles}`}
        >
          {CLINICAL_SECTIONS.map((section) => (
            <option key={section.id} value={section.id}>
              {section.title} ({describe(sectionStatus[section.id])})
            </option>
          ))}
        </select>
      </label>

      <ul className="-mx-2 hidden space-y-1 xl:block">
        {CLINICAL_SECTIONS.map((section) => {
          const isActive = activeSection === section.id;
          const status = sectionStatus[section.id];
          const isDone =
            status.invalid === 0 &&
            status.requiredLeft === 0 &&
            (status.required > 0 || status.filled === status.total);

          return (
            <li key={section.id}>
              <button
                type="button"
                onClick={() => onSectionChange(section.id)}
                aria-current={isActive ? "true" : undefined}
                className={`flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.9375rem] font-semibold leading-snug">
                    {section.title}
                  </span>
                  <span
                    className={`mt-0.5 block text-sm leading-5 ${isActive ? "" : "text-muted-foreground"}`}
                  >
                    {describe(status)}
                  </span>
                </span>
                {isDone ? (
                  <LuCheck
                    aria-hidden="true"
                    className="size-5 shrink-0 text-primary"
                  />
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
