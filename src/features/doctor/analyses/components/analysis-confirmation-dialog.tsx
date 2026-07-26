"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { FiAlertTriangle, FiLoader, FiShield, FiX } from "react-icons/fi";

export interface AnalysisEligibilityConfirmation {
  acknowledgementAccepted: true;
  singletonPregnancyConfirmed: true;
  prenatalFetalCardiacExamConfirmed: true;
}

interface AnalysisConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
  isSubmitting?: boolean;
  caseReference: string;
}

export function AnalysisConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
  caseReference,
}: AnalysisConfirmationDialogProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
          />
        </Dialog.Overlay>
        <Dialog.Content asChild>
          <motion.div
            className="fixed inset-x-4 bottom-4 z-50 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-border bg-background p-5 shadow-2xl outline-none sm:inset-0 sm:m-auto sm:h-fit sm:w-full sm:max-w-lg sm:p-6"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiShield className="size-5" aria-hidden="true" />
              </span>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className="flex size-9 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  aria-label="Close confirmation dialog"
                >
                  <FiX className="size-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-4 text-xl font-semibold text-foreground">
              Confirm AI analysis
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
              Case <strong className="font-semibold text-foreground">{caseReference}</strong> will be submitted using its current clinical and ultrasound input snapshot.
            </Dialog.Description>

            <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-800 dark:text-amber-200">
              <div className="flex items-start gap-3">
                <FiAlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <p className="leading-5">
                  This output supports clinical review. It is not a confirmed diagnosis and must not replace professional medical judgement.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={() => void onConfirm()}
                disabled={isSubmitting}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <FiLoader className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <FiShield className="size-4" aria-hidden="true" />
                )}
                {isSubmitting ? "Submitting…" : "Confirm and start"}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
