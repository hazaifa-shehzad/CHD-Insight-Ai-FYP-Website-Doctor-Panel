"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheckCircle, FiFileText, FiLock } from "react-icons/fi";

import { WorkflowStepCard } from "@/features/how-it-works/components/workflow-step-card";
import { REPORT_GENERATION_STAGE } from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";

const reportRows = [
  "Anonymized case reference",
  "CHD or Non-CHD result",
  "Configured subtype and confidence",
  "Explainability and model version",
  "Clinical decision-support disclaimer",
] as const;

export function ReportGenerationStep() {
  const shouldReduceMotion = useReducedMotion();
  const { report } = workflowContent;

  return (
    <WorkflowStepCard stage={REPORT_GENERATION_STAGE}>
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
        whileInView={shouldReduceMotion ? undefined : { opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5"
      >
        <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
          <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiFileText aria-hidden="true" className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Protected report
                </p>
                <h3 className="mt-1 font-semibold">{report.title}</h3>
              </div>
            </div>
            <FiLock aria-hidden="true" className="size-4 text-primary" />
          </div>

          <ul className="mt-4 space-y-3">
            {reportRows.map((row, index) => (
              <motion.li
                key={row}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -10 }}
                whileInView={
                  shouldReduceMotion ? undefined : { opacity: 1, x: 0 }
                }
                viewport={{ once: true }}
                transition={{
                  duration: 0.35,
                  delay: shouldReduceMotion ? 0 : index * 0.05,
                }}
                className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm"
              >
                <FiCheckCircle
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
                <span>{row}</span>
              </motion.li>
            ))}
          </ul>
        </div>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          {report.description}
        </p>
      </motion.div>
    </WorkflowStepCard>
  );
}
