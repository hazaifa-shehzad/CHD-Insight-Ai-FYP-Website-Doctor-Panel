"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiCheckCircle } from "react-icons/fi";

import { WorkflowStep } from "@/features/home/components/workflow-step";
import { HOME_WORKFLOW_STEPS } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

export function WorkflowSection() {
  const shouldReduceMotion = useReducedMotion();
  const { workflow } = homeContent;

  return (
    <section className="border-y border-border/70 bg-muted/25 py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="lg:sticky lg:top-24"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {workflow.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {workflow.title}
          </h2>
          <p className="mt-4 max-w-xl text-pretty leading-7 text-muted-foreground">
            {workflow.description}
          </p>
          <Link
            href="/how-it-works"
            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
          >
            Explore the complete workflow
            <FiArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </motion.div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-7 flex items-center gap-3 rounded-xl border border-primary/[0.15] bg-primary/[0.08] px-4 py-3 text-sm text-foreground">
            <FiCheckCircle
              aria-hidden="true"
              className="size-4 shrink-0 text-primary"
            />
            <span>
              Inputs are validated before the system permits an analysis
              request.
            </span>
          </div>
          <ol>
            {HOME_WORKFLOW_STEPS.map((item, index) => (
              <WorkflowStep
                key={item.step}
                item={item}
                isLast={index === HOME_WORKFLOW_STEPS.length - 1}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
