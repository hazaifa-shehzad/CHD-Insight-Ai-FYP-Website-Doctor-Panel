"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { ClinicalSectionId } from "@/features/clinical-data/types/clinical-field.types";

interface ClinicalFormSectionProps {
  id: ClinicalSectionId;
  title: string;
  description: string;
  children: ReactNode;
}

export function ClinicalFormSection({
  id,
  title,
  description,
  children,
}: ClinicalFormSectionProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7"
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <div className="mb-6 border-b border-border pb-5">
        <h2
          id={`${id}-title`}
          className="text-lg font-semibold tracking-tight text-foreground"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">
          Required fields are marked with <span className="text-destructive">*</span>
        </p>
      </div>
      {children}
    </motion.section>
  );
}
