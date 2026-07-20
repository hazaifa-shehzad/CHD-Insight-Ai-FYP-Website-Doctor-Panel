"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiHeart, FiLayers, FiShield } from "react-icons/fi";

import { aboutContent } from "@/features/about/content";

const heroPillars = [
  { label: "Prenatal imaging", icon: FiHeart },
  { label: "Clinical context", icon: FiLayers },
  { label: "Responsible AI", icon: FiShield },
] as const;

export function AboutHero() {
  const shouldReduceMotion = useReducedMotion();
  const { hero } = aboutContent;

  return (
    <section className="relative isolate overflow-hidden border-b border-border/70 py-20 sm:py-24 lg:py-28">
      <div className="absolute inset-y-0 right-0 -z-10 w-1/2 bg-primary/5" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {hero.eyebrow}
          </p>
          <h1 className="mt-4 max-w-4xl text-balance text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            {hero.title}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            {hero.description}
          </p>
          <Link
            href="/how-it-works"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Explore the workflow
            <FiArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: 22 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.1 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Project foundation
          </p>
          <div className="mt-5 space-y-3">
            {heroPillars.map(({ label, icon: Icon }, index) => (
              <motion.div
                key={label}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : 0.2 + index * 0.08,
                }}
                className="flex items-center gap-4 rounded-xl border border-border bg-background p-4"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <span className="font-semibold">{label}</span>
              </motion.div>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-primary/20 bg-primary/[0.08] p-4 text-sm leading-6 text-muted-foreground">
            Research evidence, clinical usability, and software traceability are
            treated as connected project requirements.
          </div>
        </motion.div>
      </div>
    </section>
  );
}
