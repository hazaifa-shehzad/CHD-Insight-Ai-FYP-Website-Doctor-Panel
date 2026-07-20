"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiActivity, FiDatabase, FiGitMerge, FiImage } from "react-icons/fi";

import { WorkflowStepCard } from "@/features/how-it-works/components/workflow-step-card";
import { FUSION_STAGE } from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";

export function FusionStep() {
  const shouldReduceMotion = useReducedMotion();
  const { fusion } = workflowContent;

  return (
    <WorkflowStepCard stage={FUSION_STAGE}>
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <h3 className="font-semibold">{fusion.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {fusion.description}
        </p>

        <div className="mt-6 grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: -14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-xl border border-border bg-background p-4 text-center"
          >
            <FiImage
              aria-hidden="true"
              className="mx-auto size-6 text-primary"
            />
            <p className="mt-2 text-sm font-semibold">Image embedding</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Visual feature vector
            </p>
          </motion.div>
          <div className="flex justify-center">
            <motion.div
              animate={
                shouldReduceMotion ? undefined : { rotate: [0, 4, -4, 0] }
              }
              transition={{
                duration: 3,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <FiGitMerge aria-hidden="true" className="size-5" />
            </motion.div>
          </div>
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-xl border border-border bg-background p-4 text-center"
          >
            <FiDatabase
              aria-hidden="true"
              className="mx-auto size-6 text-primary"
            />
            <p className="mt-2 text-sm font-semibold">Clinical embedding</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tabular feature vector
            </p>
          </motion.div>
        </div>

        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/[0.08] p-5 text-center">
          <FiActivity
            aria-hidden="true"
            className="mx-auto size-6 text-primary"
          />
          <p className="mt-2 font-semibold">Fused multimodal representation</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Processed by the configured classification head.
          </p>
        </div>
      </div>
    </WorkflowStepCard>
  );
}
