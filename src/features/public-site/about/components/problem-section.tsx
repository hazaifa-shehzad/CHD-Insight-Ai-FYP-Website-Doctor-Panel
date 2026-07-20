"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiActivity, FiAlertCircle, FiImage, FiLayers } from "react-icons/fi";

import { aboutContent } from "@/features/about/content";

const problemSignals = [
  { title: "Variable image evidence", icon: FiImage },
  { title: "Distributed clinical context", icon: FiLayers },
  { title: "Specialist-dependent interpretation", icon: FiActivity },
] as const;

export function ProblemSection() {
  const shouldReduceMotion = useReducedMotion();
  const { problem } = aboutContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {problem.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {problem.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {problem.description}
          </p>
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] p-4">
            <FiAlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
            />
            <p className="text-sm leading-6 text-muted-foreground">
              {problem.emphasis}
            </p>
          </div>
        </motion.div>

        <div className="grid gap-3">
          {problemSignals.map(({ title, icon: Icon }, index) => (
            <motion.article
              key={title}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.45 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : index * 0.08,
              }}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon aria-hidden="true" className="size-5" />
              </div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Handled as part of one traceable review workflow.
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
