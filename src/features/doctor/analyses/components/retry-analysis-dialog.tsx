"use client";

import { useContext } from "react";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import * as Dialog from "@radix-ui/react-dialog";
import { useForm } from "react-hook-form";
import { motion, useReducedMotion } from "motion/react";
import { FiLoader, FiRefreshCw, FiX } from "react-icons/fi";
import { retryAnalysisInputSchema } from "@/features/analyses/schemas/analysis.schema";

interface RetryFormValues {
  reason: string;
}

interface RetryAnalysisDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysisId: string;
  onConfirm: (reason?: string) => Promise<void>;
  isSubmitting?: boolean;
}

export function RetryAnalysisDialog({
  open,
  onOpenChange,
  analysisId,
  onConfirm,
  isSubmitting = false,
}: RetryAnalysisDialogProps) {
  const visible = useContext(WorkspaceVisible);
  const shouldReduceMotion = useReducedMotion();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RetryFormValues>({
    defaultValues: { reason: "" },
  });

  async function submit(values: RetryFormValues) {
    const parsed = retryAnalysisInputSchema.safeParse({
      analysisId,
      reason: values.reason.trim() || undefined,
    });

    if (!parsed.success) {
      setError("reason", {
        type: "validate",
        message: parsed.error.issues[0]?.message ?? "Enter a valid retry note.",
      });
      return;
    }

    try {
      await onConfirm(parsed.data.reason);
      reset();
      onOpenChange(false);
    } catch {
      setError("reason", {
        type: "server",
        message: "Check the latest case analyses before proceeding.",
      });
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!isSubmitting) {
      if (!nextOpen) {
        reset();
      }
      onOpenChange(nextOpen);
    }
  }

  return (
    <Dialog.Root open={open && visible} onOpenChange={handleOpenChange}>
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
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={isSubmitting}
                  className="flex size-9 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  aria-label="Close retry dialog"
                >
                  <FiX className="size-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <Dialog.Title className="mt-4 text-xl font-semibold text-foreground">
              Retry analysis
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
              The existing failed record will remain available for traceability.
              A safe retry will restart processing with the saved input
              snapshot.
            </Dialog.Description>

            <form onSubmit={handleSubmit(submit)} className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="retry-reason"
                  className="text-sm font-medium text-foreground"
                >
                  Retry note{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </label>
                <textarea
                  id="retry-reason"
                  rows={4}
                  maxLength={500}
                  placeholder="Add useful context for the audit record."
                  aria-invalid={Boolean(errors.reason)}
                  aria-describedby={
                    errors.reason ? "retry-reason-error" : undefined
                  }
                  className="mt-2 w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/30"
                  {...register("reason")}
                />
                {errors.reason ? (
                  <p
                    id="retry-reason-error"
                    className="mt-1.5 text-sm text-destructive"
                    role="alert"
                  >
                    {errors.reason.message}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <FiLoader
                      className="size-4 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : (
                    <FiRefreshCw className="size-4" aria-hidden="true" />
                  )}
                  {isSubmitting ? "Restarting…" : "Retry analysis"}
                </button>
              </div>
            </form>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
