"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiLock } from "react-icons/fi";

import { homeContent } from "@/features/home/content";

export function FinalCta() {
  const shouldReduceMotion = useReducedMotion();
  const { cta } = homeContent;

  return (
    <section className="border-t border-border/70 bg-muted/30 py-20 sm:py-24">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.55 }}
        className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          {cta.eyebrow}
        </p>
        <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          {cta.title}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-pretty leading-7 text-muted-foreground">
          {cta.description}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/supported-chd"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {cta.primaryAction}
            <FiArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold transition duration-200 hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <FiLock aria-hidden="true" className="size-4 text-primary" />
            {cta.secondaryAction}
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
