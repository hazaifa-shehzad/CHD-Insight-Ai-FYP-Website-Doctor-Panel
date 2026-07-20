"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  FiCheck,
  FiCpu,
  FiDatabase,
  FiEye,
  FiFileText,
  FiImage,
} from "react-icons/fi";

import type {
  WorkflowIconName,
  WorkflowStage,
} from "@/features/how-it-works/types/workflow.types";

const STAGE_ICONS: Record<WorkflowIconName, IconType> = {
  brain: FiCpu,
  database: FiDatabase,
  eye: FiEye,
  file: FiFileText,
  image: FiImage,
};

interface WorkflowStepCardProps {
  readonly stage: WorkflowStage;
  readonly children: ReactNode;
  readonly reverse?: boolean;
}

export function WorkflowStepCard({
  stage,
  children,
  reverse = false,
}: WorkflowStepCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = STAGE_ICONS[stage.icon];

  return (
    <motion.section
      id={stage.id}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.55 }}
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7 lg:p-8"
    >
      <div
        className={`grid gap-8 lg:grid-cols-2 lg:items-center ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}
      >
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon aria-hidden="true" className="size-5" />
            </div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              Step {stage.step}
            </p>
          </div>
          <h2 className="mt-5 text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
            {stage.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {stage.description}
          </p>
          <ul className="mt-6 space-y-3">
            {stage.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-sm leading-6"
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <FiCheck aria-hidden="true" className="size-3" />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl border border-primary/20 bg-primary/[0.08] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Stage output
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {stage.outcome}
            </p>
          </div>
        </div>
        <div>{children}</div>
      </div>
    </motion.section>
  );
}
