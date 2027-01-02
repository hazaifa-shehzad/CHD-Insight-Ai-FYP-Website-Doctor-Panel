"use client";

import { motion, useReducedMotion } from "motion/react";
import { HiCheck } from "react-icons/hi2";

import type { CaseTimelineEvent } from "@/features/cases/types/case.types";
import {
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface CaseStatusTimelineProps {
  events: CaseTimelineEvent[];
}

function formatTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function CaseStatusTimeline({ events }: CaseStatusTimelineProps) {
  const prefersReducedMotion = useReducedMotion();
  const orderedEvents = [...events].sort(
    (left, right) =>
      new Date(right.occurredAt).getTime() -
      new Date(left.occurredAt).getTime(),
  );

  return (
    <section
      aria-labelledby="case-timeline-heading"
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <h2
        className="text-lg font-semibold text-foreground"
        id="case-timeline-heading"
      >
        Status timeline
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {events.length
          ? "Most recent events first."
          : "No events were returned for this case."}
      </p>

      <ol className="mt-6 space-y-0">
        {orderedEvents.map((event, index) => (
          <motion.li
            animate={{ opacity: 1, y: 0 }}
            className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-3 pb-6 last:pb-0"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            key={event.id}
            transition={{ duration: 0.25, delay: Math.min(index, 10) * 0.04 }}
          >
            {index < orderedEvents.length - 1 ? (
              <span
                aria-hidden="true"
                className="absolute bottom-0 left-[15px] top-8 w-px bg-border"
              />
            ) : null}
            <span
              className={`relative z-10 inline-flex size-8 items-center justify-center rounded-full border ${getCaseStatusBadgeClasses(
                event.status,
              )}`}
            >
              <HiCheck aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0 pt-0.5">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="font-semibold text-foreground">{event.label}</h3>
                <time
                  className="text-xs text-muted-foreground"
                  dateTime={event.occurredAt}
                >
                  {formatTimestamp(event.occurredAt)}
                </time>
              </div>
              {event.description && (
                <p className="mt-1 whitespace-pre-wrap wrap-anywhere text-sm leading-6 text-muted-foreground">
                  {event.description}
                </p>
              )}
              <p className="mt-1 text-xs font-medium text-foreground">
                {getCaseStatusLabel(event.status)} · By {event.actor}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
