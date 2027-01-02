"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheckCircle } from "react-icons/fi";
import type { FeedbackRecord } from "@/features/doctor/feedback/types/feedback.types";
import {
  formatFeedbackDate,
  getClinicalLabelText,
  getFeedbackStatusLabel,
} from "@/features/doctor/feedback/utils/feedback.utils";

interface FeedbackSuccessStateProps {
  feedback: FeedbackRecord;
  /** Left out when the feedback is read-only. */ onEdit?: () => void;
}

export function FeedbackSuccessState({
  feedback,
  onEdit,
}: FeedbackSuccessStateProps) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-6"
      aria-live="polite"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-3">
          <FiCheckCircle
            className="mt-0.5 size-6 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Feedback recorded
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Your review is stored separately from the original AI prediction
              and will not alter the analysis result.
            </p>
          </div>
        </div>
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Edit feedback
          </button>
        ) : null}
      </div>
      <dl className="mt-5 grid gap-3 border-t border-border/70 pt-5 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-muted-foreground">
            Review status
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {getFeedbackStatusLabel(feedback.status)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted-foreground">
            Last updated
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {formatFeedbackDate(feedback.updatedAt)}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-muted-foreground">
            Your clinical label
          </dt>
          <dd className="mt-1 text-sm font-semibold text-foreground">
            {getClinicalLabelText(feedback.clinicalLabel)}
          </dd>
        </div>
        <div className="min-w-0 sm:col-span-2">
          <dt className="text-sm font-medium text-muted-foreground">
            Comments
          </dt>
          <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground wrap-anywhere">
            {feedback.comments ?? "No comments"}
          </dd>
        </div>
      </dl>
    </motion.section>
  );
}
