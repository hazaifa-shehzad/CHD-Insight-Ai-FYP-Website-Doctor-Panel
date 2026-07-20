"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiArrowDown, FiCheckCircle } from "react-icons/fi";

import { CLASSIFICATION_STAGES } from "@/features/supported-chd/constants/chd-types.constants";
import { supportedChdContent } from "@/features/supported-chd/content";

export function ClassificationOverview() {
  const shouldReduceMotion = useReducedMotion();
  const { classification } = supportedChdContent;

  return (
    <section className="border-b border-border/70 bg-muted/25 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {classification.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {classification.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {classification.description}
          </p>
        </motion.div>

        <div className="mx-auto mt-12 max-w-3xl">
          {CLASSIFICATION_STAGES.map((stage, index) => (
            <div key={stage.step}>
              <motion.article
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.45 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                }}
                className="grid grid-cols-[auto_1fr_auto] items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {stage.step}
                </span>
                <div>
                  <h3 className="font-semibold">{stage.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {stage.description}
                  </p>
                </div>
                <FiCheckCircle
                  aria-hidden="true"
                  className="mt-1 size-4 text-primary"
                />
              </motion.article>
              {index < CLASSIFICATION_STAGES.length - 1 && (
                <div
                  className="flex h-10 items-center justify-center"
                  aria-hidden="true"
                >
                  <FiArrowDown className="size-4 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
