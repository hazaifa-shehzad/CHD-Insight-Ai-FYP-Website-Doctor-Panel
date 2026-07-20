"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiBarChart2, FiEye, FiInfo, FiLayers } from "react-icons/fi";

import { homeContent } from "@/features/home/content";

const explanationItems = [
  {
    label: "Image attention",
    value: "Highlighted model-relevant regions",
    icon: FiEye,
  },
  {
    label: "Clinical contribution",
    value: "Ranked structured feature influence",
    icon: FiBarChart2,
  },
  {
    label: "Model context",
    value: "Confidence, version, and analysis time",
    icon: FiLayers,
  },
] as const;

export function ExplainabilitySection() {
  const shouldReduceMotion = useReducedMotion();
  const { explainability } = homeContent;

  return (
    <section className="border-y border-border/70 bg-muted/25 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, x: -22 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {explainability.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {explainability.title}
          </h2>
          <p className="mt-4 max-w-xl text-pretty leading-7 text-muted-foreground">
            {explainability.description}
          </p>

          <div className="mt-8 space-y-3">
            {explanationItems.map(({ label, value, icon: Icon }, index) => (
              <motion.div
                key={label}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                whileInView={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : index * 0.07,
                }}
                className="flex items-start gap-3 rounded-xl border border-border bg-card p-4"
              >
                <Icon
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
                <div>
                  <h3 className="text-sm font-semibold">{label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
          whileInView={
            shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }
          }
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Explanation preview
              </p>
              <h3 className="mt-1 font-semibold">
                Model attention and feature context
              </h3>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Illustrative
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-[1.1fr_0.9fr]">
            <div className="relative min-h-64 overflow-hidden rounded-xl border border-border bg-muted">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_58%_45%,hsl(var(--primary)/0.45),transparent_18%),radial-gradient(circle_at_43%_60%,hsl(var(--primary)/0.2),transparent_24%)]" />
              <div className="absolute inset-5 rounded-[45%] border border-primary/25" />
              <div className="absolute inset-x-7 bottom-5 rounded-lg border border-border bg-background/[0.08]5 p-3 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <FiInfo
                    aria-hidden="true"
                    className="size-3.5 text-primary"
                  />
                  Attention indicates model focus, not clinical causality.
                </div>
              </div>
            </div>
            <div className="space-y-3">
              {[
                "Maternal risk profile",
                "Gestational context",
                "Imaging representation",
              ].map((label, index) => (
                <div
                  key={label}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-medium">
                    <span>{label}</span>
                    <span className="text-muted-foreground">
                      {[76, 61, 84][index]}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{
                        width: shouldReduceMotion
                          ? `${[76, 61, 84][index]}%`
                          : 0,
                      }}
                      whileInView={{ width: `${[76, 61, 84][index]}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.7,
                        delay: shouldReduceMotion ? 0 : index * 0.08,
                      }}
                      className="h-full rounded-full bg-primary/[0.65]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
