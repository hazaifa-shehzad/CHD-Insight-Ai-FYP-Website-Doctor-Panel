"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiBarChart2, FiEye, FiInfo } from "react-icons/fi";

import { WorkflowStepCard } from "@/features/how-it-works/components/workflow-step-card";
import { EXPLAINABILITY_STAGE } from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";

const contributors = [
  { label: "Image representation", value: 84 },
  { label: "Clinical risk context", value: 68 },
  { label: "Gestational information", value: 57 },
] as const;

export function ExplainabilityStep() {
  const shouldReduceMotion = useReducedMotion();
  const { explainability } = workflowContent;

  return (
    <WorkflowStepCard stage={EXPLAINABILITY_STAGE} reverse>
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-[1.05fr_0.95fr]">
          <div className="relative min-h-60 overflow-hidden rounded-xl border border-border bg-background">
            <div className="absolute inset-6 rounded-[44%] border border-primary/20 bg-primary/5" />
            <motion.div
              initial={
                shouldReduceMotion ? false : { opacity: 0.3, scale: 0.85 }
              }
              animate={
                shouldReduceMotion
                  ? undefined
                  : { opacity: [0.3, 0.62, 0.3], scale: [0.85, 1.08, 0.85] }
              }
              transition={{
                duration: 3.8,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
              className="absolute left-[38%] top-[34%] size-24 rounded-full bg-primary/30 blur-xl"
            />
            <div className="absolute inset-0 grid place-items-center">
              <FiEye aria-hidden="true" className="size-16 text-primary/70" />
            </div>
          </div>

          <div className="space-y-3">
            {contributors.map((item, index) => (
              <div
                key={item.label}
                className="rounded-xl border border-border bg-background p-3"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium">
                  <span>{item.label}</span>
                  <span className="text-muted-foreground">{item.value}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    initial={{
                      width: shouldReduceMotion ? `${item.value}%` : 0,
                    }}
                    whileInView={{ width: `${item.value}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.65,
                      delay: shouldReduceMotion ? 0 : index * 0.08,
                    }}
                    className="h-full rounded-full bg-primary/[0.65]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-background p-4">
          <FiInfo
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <div>
            <h3 className="text-sm font-semibold">{explainability.title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {explainability.description}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <FiBarChart2 aria-hidden="true" className="size-3.5 text-primary" />
          Illustration only. Production values come from the active model
          explanation pipeline.
        </div>
      </div>
    </WorkflowStepCard>
  );
}
