"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiCheckCircle, FiShield } from "react-icons/fi";

import { aboutContent } from "@/features/about/content";

const purposePoints = [
  "Keep the qualified professional responsible for interpretation.",
  "Present the model result together with confidence and limitations.",
  "Preserve the inputs and model version used for each analysis.",
] as const;

export function ClinicalPurposeSection() {
  const shouldReduceMotion = useReducedMotion();
  const { purpose } = aboutContent;

  return (
    <section className="border-t border-border/70 bg-muted/30 py-20 sm:py-24">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.55 }}
        className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8"
      >
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:p-10">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiShield aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {purpose.eyebrow}
          </p>
          <h2 className="mt-3 max-w-3xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {purpose.title}
          </h2>
          <p className="mt-4 max-w-3xl text-pretty leading-7 text-muted-foreground">
            {purpose.description}
          </p>

          <ul className="mt-7 grid gap-3 sm:grid-cols-3">
            {purposePoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 rounded-xl border border-border bg-background p-4 text-sm leading-6"
              >
                <FiCheckCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/supported-chd"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Review supported scope
            <FiArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
