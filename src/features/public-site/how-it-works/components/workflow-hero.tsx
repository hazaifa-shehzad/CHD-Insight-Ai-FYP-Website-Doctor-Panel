"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiCheckCircle, FiGitMerge } from "react-icons/fi";

import { workflowContent } from "@/features/how-it-works/content";

export function WorkflowHero() {
  const shouldReduceMotion = useReducedMotion();
  const { hero } = workflowContent;

  return (
    <section className="relative isolate overflow-hidden border-b border-border/70 py-20 sm:py-24 lg:py-28">
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-primary/5" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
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
            href="/supported-chd"
            className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {hero.action}
            <FiArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
          animate={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.1 }}
          className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
        >
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FiGitMerge aria-hidden="true" className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Workflow principle
              </p>
              <h2 className="mt-1 font-semibold">
                Validate before inference, explain after inference
              </h2>
            </div>
          </div>
          <ol className="mt-5 space-y-3">
            {[
              "Validated case inputs",
              "Versioned multimodal processing",
              "Professional result review",
            ].map((item, index) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm font-medium"
              >
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {index + 1}
                </span>
                <span>{item}</span>
                <FiCheckCircle
                  aria-hidden="true"
                  className="ml-auto size-4 text-primary"
                />
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </section>
  );
}
