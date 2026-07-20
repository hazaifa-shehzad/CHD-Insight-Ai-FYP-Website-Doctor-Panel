"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiDatabase, FiFileText, FiGitMerge, FiLock } from "react-icons/fi";

import type {
  HomeIconName,
  WorkflowStepItem,
} from "@/features/home/types/home.types";

const WORKFLOW_ICONS: Partial<Record<HomeIconName, IconType>> = {
  database: FiDatabase,
  file: FiFileText,
  fusion: FiGitMerge,
  lock: FiLock,
};

interface WorkflowStepProps {
  readonly item: WorkflowStepItem;
  readonly isLast: boolean;
}

export function WorkflowStep({ item, isLast }: WorkflowStepProps) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = WORKFLOW_ICONS[item.icon] ?? FiDatabase;

  return (
    <motion.li
      initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{
        duration: 0.45,
        delay: shouldReduceMotion ? 0 : item.step * 0.06,
      }}
      className="relative grid grid-cols-[auto_1fr] gap-4 pb-8 last:pb-0"
    >
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-5 top-11 h-[calc(100%-2rem)] w-px bg-border"
        />
      )}
      <div className="relative z-10 flex size-10 items-center justify-center rounded-full border border-primary/20 bg-background text-primary shadow-sm">
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <div className="pt-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Step {item.step}
        </p>
        <h3 className="mt-1 text-base font-semibold">{item.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {item.description}
        </p>
      </div>
    </motion.li>
  );
}
