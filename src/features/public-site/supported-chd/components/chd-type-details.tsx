"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheckCircle, FiInfo, FiShield } from "react-icons/fi";

import type { CHDType } from "@/features/supported-chd/types/chd-type.types";

interface ChdTypeDetailsProps {
  readonly chdType: CHDType;
}

export function ChdTypeDetails({ chdType }: ChdTypeDetailsProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.section
      key={chdType.slug}
      id="chd-type-details"
      aria-live="polite"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7 lg:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Selected CHD category
          </p>
          <h3 className="mt-2 text-2xl font-semibold tracking-tight">
            {chdType.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {chdType.summary}
          </p>
        </div>
        <span className="w-fit rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          {chdType.abbreviation}
        </span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FiInfo aria-hidden="true" className="size-4 text-primary" />
            Anatomy overview
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {chdType.anatomy}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-background p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <FiShield aria-hidden="true" className="size-4 text-primary" />
            Prenatal review context
          </div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {chdType.prenatalReview}
          </p>
        </article>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <article className="rounded-xl border border-border bg-background p-5">
          <h4 className="text-sm font-semibold">Common review points</h4>
          <ul className="mt-3 space-y-2">
            {chdType.reviewPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-sm leading-6 text-muted-foreground"
              >
                <FiCheckCircle
                  aria-hidden="true"
                  className="mt-1 size-3.5 shrink-0 text-primary"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="rounded-xl border border-primary/20 bg-primary/[0.08] p-5">
          <h4 className="text-sm font-semibold text-foreground">
            Model scope rule
          </h4>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {chdType.modelScope}
          </p>
        </article>
      </div>
    </motion.section>
  );
}
