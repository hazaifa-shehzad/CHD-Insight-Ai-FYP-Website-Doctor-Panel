"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheckCircle, FiImage, FiMaximize2 } from "react-icons/fi";

import { WorkflowStepCard } from "@/features/how-it-works/components/workflow-step-card";
import {
  IMAGE_PROCESSING_DETAILS,
  IMAGE_PROCESSING_STAGE,
} from "@/features/how-it-works/constants/workflow.constants";
import { workflowContent } from "@/features/how-it-works/content";

export function ImageProcessingStep() {
  const shouldReduceMotion = useReducedMotion();
  const { image } = workflowContent;

  return (
    <WorkflowStepCard stage={IMAGE_PROCESSING_STAGE}>
      <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
        <div className="relative min-h-64 overflow-hidden rounded-xl border border-border bg-background">
          <div className="absolute inset-6 rounded-[42%] border border-primary/20 bg-primary/5" />
          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0.35, scale: 0.85 }
            }
            animate={
              shouldReduceMotion
                ? undefined
                : { opacity: [0.35, 0.65, 0.35], scale: [0.85, 1.04, 0.85] }
            }
            transition={{
              duration: 4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
            className="absolute left-[42%] top-[35%] size-24 rounded-full bg-primary/20 blur-xl"
          />
          <div className="absolute inset-0 grid place-items-center">
            <FiImage
              aria-hidden="true"
              className="size-20 text-primary/[0.08]0"
            />
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-lg border border-border bg-background/90 p-3 text-xs backdrop-blur-sm">
            <span className="flex items-center gap-2 font-medium">
              <FiCheckCircle
                aria-hidden="true"
                className="size-3.5 text-primary"
              />
              Approved image input
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <FiMaximize2 aria-hidden="true" className="size-3.5" />
              Model-ready
            </span>
          </div>
        </div>

        <div className="mt-4">
          <h3 className="font-semibold">{image.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {image.description}
          </p>
        </div>

        <dl className="mt-4 grid gap-2">
          {IMAGE_PROCESSING_DETAILS.map((detail) => (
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
