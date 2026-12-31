import type { ReactNode } from "react";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalFormSectionProps {
  id: ClinicalSectionId;
  title: string;
  description: string;
  hasRequiredFields: boolean;
  children: ReactNode;
}

export function ClinicalFormSection({
  id,
  title,
  description,
  hasRequiredFields,
  children,
}: ClinicalFormSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`}>
      <h2
        id={`${id}-title`}
        className="text-xl font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      <p className="mb-6 mt-1 leading-7 text-muted-foreground">
        {description}{" "}
        {hasRequiredFields ? (
          <>
            Fields marked <span className="text-destructive">*</span> are
            required.
          </>
        ) : (
          "Everything here is optional."
        )}
      </p>
      {children}
    </section>
  );
}
