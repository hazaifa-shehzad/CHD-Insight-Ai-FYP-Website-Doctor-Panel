"use client";

import { useContext } from "react";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { FiLoader, FiX } from "react-icons/fi";
import { buttonStyles } from "@/components/ui/button-styles";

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
  const visible = useContext(WorkspaceVisible);
  const shouldReduceMotion = useReducedMotion();

  return (
    <Dialog.Root
      open={open && visible}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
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
            className="fixed inset-x-4 bottom-4 z-50 max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-border bg-card p-5 shadow-2xl outline-none sm:inset-0 sm:m-auto sm:h-fit sm:w-full sm:max-w-lg sm:p-6"
            initial={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          >
            <div className="flex items-start justify-between gap-4">
              <Dialog.Title className="text-xl font-semibold leading-9 text-foreground">
                Run the AI analysis?
              </Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  aria-label="Close confirmation dialog"
                >
                  <FiX className="size-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
            <Dialog.Description className="mt-2 leading-7 text-muted-foreground">
              Case{" "}
              <strong className="font-semibold text-foreground">
                {caseReference}
              </strong>{" "}
              will use the approved research record and verified ultrasound
              images. These inputs are locked during processing.
            </Dialog.Description>

            <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-[0.9375rem] leading-6 text-amber-900">
              Academic research only. This model has not been clinically
              validated for diagnosis.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className={`${buttonStyles.secondary} h-12`}
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="button"
                onClick={() => void onConfirm()}
                disabled={isSubmitting}
                className={`${buttonStyles.primary} h-12`}
              >
                {isSubmitting ? (
                  <FiLoader
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : null}
                {isSubmitting ? "Starting…" : "Run analysis"}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
