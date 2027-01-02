"use client";

import { FEEDBACK_COMMENT_MAX_LENGTH } from "@/features/doctor/feedback/constants/feedback.constants";

interface FeedbackCommentsProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

export function FeedbackComments({
  value,
  onChange,
  disabled = false,
  error,
}: FeedbackCommentsProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        <label
          htmlFor="feedback-comments"
          className="text-sm font-semibold text-foreground"
        >
          Review comments{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <span
          className={`text-xs tabular-nums ${value.trim().length > FEEDBACK_COMMENT_MAX_LENGTH ? "font-semibold text-destructive" : "text-muted-foreground"}`}
          aria-live="polite"
        >
          {value.length}/{FEEDBACK_COMMENT_MAX_LENGTH}
        </span>
      </div>
      <textarea
        id="feedback-comments"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        rows={5}
        placeholder="Add short observations. Leave out names and other details that identify a person."
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "feedback-comments-error" : undefined}
        className="min-h-32 w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {error ? (
        <p
          id="feedback-comments-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
