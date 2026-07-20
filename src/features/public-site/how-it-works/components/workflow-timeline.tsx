"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiCpu, FiDatabase, FiEye, FiFileText, FiImage } from "react-icons/fi";

import { WORKFLOW_STAGES } from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";
import type { WorkflowIconName } from "@/features/how-it-works/types/workflow.types";

const TIMELINE_ICONS: Record<WorkflowIconName, IconType> = {
  brain: FiCpu,
  database: FiDatabase,
  eye: FiEye,
  file: FiFileText,
  image: FiImage,
};

export function WorkflowTimeline() {
  const shouldReduceMotion = useReducedMotion();
  const { timeline } = workflowContent;

  return (
    <section className="border-b border-border/70 bg-muted/25 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {timeline.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {timeline.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {timeline.description}
          </p>
        </motion.div>

        <nav
          aria-label="Analysis workflow stages"
          className="mt-10 overflow-x-auto pb-2"
        >
          <ol className="grid min-w-[760px] grid-cols-5 gap-3">
            {WORKFLOW_STAGES.map((stage, index) => {
              const Icon = TIMELINE_ICONS[stage.icon];
              return (
                <motion.li
                  key={stage.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={
                    shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                  }
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{
                    duration: 0.4,
                    delay: shouldReduceMotion ? 0 : index * 0.06,
                  }}
                  className="relative"
                >
                  {index < WORKFLOW_STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[calc(50%+1.5rem)] right-[-1.75rem] top-6 h-px bg-border"
                    />
                  )}
                  <a
                    href={`#${stage.id}`}
                    className="relative flex h-full flex-col items-center rounded-2xl border border-border bg-card p-4 text-center shadow-sm transition duration-200 hover:border-primary/30 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                      Step {stage.step}
                    </span>
                    <span className="mt-1 text-sm font-semibold">
                      {stage.shortTitle}
                    </span>
                  </a>
                </motion.li>
              );
            })}
          </ol>
        </nav>
      </div>
    </section>
  );
}
