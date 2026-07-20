"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheck, FiDatabase } from "react-icons/fi";

import { WorkflowStepCard } from "@/features/how-it-works/components/workflow-step-card";
import {
  CLINICAL_PROCESSING_DETAILS,
  CLINICAL_PROCESSING_STAGE,
} from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";

const clinicalFields = [
  { label: "Maternal age", width: 72 },
  { label: "Gestational context", width: 84 },
  { label: "Clinical risk profile", width: 64 },
  { label: "Relevant medical history", width: 78 },
] as const;

export function ClinicalProcessingStep() {
  const shouldReduceMotion = useReducedMotion();
  const { clinical } = workflowContent;

  return (
    <WorkflowStepCard stage={CLINICAL_PROCESSING_STAGE} reverse>
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiDatabase aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold">{clinical.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Human-readable values remain separate from model-ready features.
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {clinicalFields.map((field, index) => (
            <div
              key={field.label}
              className="rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-medium">{field.label}</span>
                <span className="flex items-center gap-1 text-xs font-medium text-primary">
                  <FiCheck aria-hidden="true" className="size-3.5" />
                  Validated
                </span>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{
                    width: shouldReduceMotion ? `${field.width}%` : 0,
                  }}
                  whileInView={{ width: `${field.width}%` }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.65,
                    delay: shouldReduceMotion ? 0 : index * 0.07,
                  }}
                  className="h-full rounded-full bg-primary/60"
                />
              </div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-sm leading-6 text-muted-foreground">
          {clinical.description}
        </p>

        <dl className="mt-4 grid gap-2">
          {CLINICAL_PROCESSING_DETAILS.map((detail) => (
            <div
              key={detail.label}
              className="grid grid-cols-[7rem_1fr] gap-3 rounded-lg border border-border bg-background p-3 text-sm"
            >
              <dt className="font-medium text-muted-foreground">
                {detail.label}
              </dt>
              <dd className="font-medium text-foreground">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </WorkflowStepCard>
  );
}
