"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

import { buttonStyles } from "@/components/ui/button-styles";
import type { ContactSubmissionResponse } from "@/features/contact/types/contact.types";

interface ContactSuccessStateProps {
  readonly response: ContactSubmissionResponse;
  readonly onReset: () => void;
}

export function ContactSuccessState({ response, onReset }: ContactSuccessStateProps) {
  const panelRef = useRef<HTMLElement>(null);

  // the long form is replaced by this short panel, so bring it into view
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "start" });
  }, []);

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
      ref={panelRef}
      tabIndex={-1}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      aria-labelledby="contact-success-title"
      className="scroll-mt-28 self-start rounded-xl bg-accent p-6 outline-none sm:p-10"
    >
      <h2 id="contact-success-title" className="text-3xl font-bold tracking-[-0.03em]">
        Enquiry submitted
      </h2>
      <p className="mt-3 text-lg leading-8">{response.message}</p>

      <dl className="mt-6 grid gap-4">
        <div>
          <dt className="text-sm text-muted-foreground">Reference ID</dt>
          <dd className="mt-1 break-all font-semibold">{response.referenceId}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">Submitted</dt>
          <dd className="mt-1 font-semibold">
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
          className={buttonStyles.secondary}
        >
          Copy reference
        </button>
        <button
          type="button"
          onClick={onReset}
          className={buttonStyles.primary}
        >
          Send another enquiry
        </button>
      </div>
    </motion.section>
  );
}
