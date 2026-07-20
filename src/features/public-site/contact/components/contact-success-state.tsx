"use client";

import { motion } from "motion/react";
import { FiCheckCircle, FiCopy, FiRefreshCw } from "react-icons/fi";
import { toast } from "sonner";

import type { ContactSubmissionResponse } from "@/features/contact/types/contact.types";

interface ContactSuccessStateProps {
  readonly response: ContactSubmissionResponse;
  readonly onReset: () => void;
}

export function ContactSuccessState({ response, onReset }: ContactSuccessStateProps) {
  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(response.referenceId);
      toast.success("Reference ID copied.");
    } catch {
      toast.error("The reference ID could not be copied.");
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby="contact-success-title"
      className="border border-primary/30 bg-primary/5 p-6 sm:p-8"
    >
      <span className="flex size-12 items-center justify-center bg-primary text-primary-foreground">
        <FiCheckCircle aria-hidden="true" className="size-6" />
      </span>
      <h2 id="contact-success-title" className="mt-5 text-2xl font-semibold text-foreground">Enquiry submitted</h2>
      <p className="mt-3 leading-7 text-muted-foreground">{response.message}</p>

      <dl className="mt-6 grid gap-4 border-y border-primary/20 py-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Reference ID</dt>
          <dd className="mt-1 break-all font-mono text-sm text-foreground">{response.referenceId}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Submitted</dt>
          <dd className="mt-1 text-sm text-foreground">
            {new Intl.DateTimeFormat(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(new Date(response.submittedAt))}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={copyReference}
          className="inline-flex min-h-11 items-center justify-center gap-2 border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <FiCopy aria-hidden="true" />
          Copy reference
        </button>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <FiRefreshCw aria-hidden="true" />
          Send another enquiry
        </button>
      </div>
    </motion.section>
  );
}
