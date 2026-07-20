"use client";

import { motion, useReducedMotion } from "motion/react";

import { ABOUT_SCOPE } from "@/features/about/constants/about.constants";
import { aboutContent } from "@/features/about/content";

const statusClasses = {
  Included:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  Controlled:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  Future: "border-border bg-muted text-muted-foreground",
} as const;

export function ProjectScopeSection() {
  const shouldReduceMotion = useReducedMotion();
  const { scope } = aboutContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.78fr_1.22fr] lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {scope.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {scope.title}
          </h2>
          <p className="mt-4 max-w-xl text-pretty leading-7 text-muted-foreground">
            {scope.description}
          </p>
        </motion.div>

        <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {ABOUT_SCOPE.map((item, index) => (
            <motion.article
              key={item.title}
              initial={shouldReduceMotion ? false : { opacity: 0, x: 16 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, x: 0 }
              }
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.42,
                delay: shouldReduceMotion ? 0 : index * 0.06,
              }}
              className="p-5 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                <span
                  className={`w-fit shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses[item.status]}`}
                >
                  {item.status}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
