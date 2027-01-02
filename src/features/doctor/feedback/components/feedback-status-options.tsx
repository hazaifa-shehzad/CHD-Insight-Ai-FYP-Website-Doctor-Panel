"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiCheckCircle, FiHelpCircle, FiXCircle } from "react-icons/fi";
import { FEEDBACK_STATUS_OPTIONS } from "@/features/doctor/feedback/constants/feedback.constants";
import type { FeedbackStatus } from "@/features/doctor/feedback/types/feedback.types";

interface FeedbackStatusOptionsProps {
  value: FeedbackStatus | undefined;
  onChange: (value: FeedbackStatus) => void;
  disabled?: boolean;
  error?: string;
}

const icons = {
  consistent: FiCheckCircle,
  inconsistent: FiXCircle,
  needs_review: FiHelpCircle,
} satisfies Record<FeedbackStatus, typeof FiCheckCircle>;

export function FeedbackStatusOptions({ value, onChange, disabled = false, error }: FeedbackStatusOptionsProps) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <fieldset className="space-y-3" aria-describedby={error ? "feedback-status-error" : undefined}>
      <legend className="text-sm font-semibold text-foreground">Clinical review status *</legend>
      <div className="grid gap-3 lg:grid-cols-3">
        {FEEDBACK_STATUS_OPTIONS.map((option) => {
          const Icon = icons[option.value];
          const selected = value === option.value;
          return (
            <motion.label
              key={option.value}
              whileHover={shouldReduceMotion || disabled ? undefined : { y: -2 }}
              transition={{ duration: 0.18 }}
              className={`relative flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background ${selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40"} ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                type="radio"
                name="feedback-status"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                disabled={disabled}
                className="sr-only"
              />
              <Icon className={`mt-0.5 size-5 shrink-0 ${selected ? "text-primary" : "text-muted-foreground"}`} aria-hidden="true" />
              <span className="space-y-1">
                <span className="block text-sm font-semibold text-foreground">{option.label}</span>
                <span className="block text-sm leading-5 text-muted-foreground">{option.description}</span>
              </span>
            </motion.label>
          );
        })}
      </div>
      {error ? <p id="feedback-status-error" role="alert" className="text-sm text-destructive">{error}</p> : null}
    </fieldset>
  );
}
