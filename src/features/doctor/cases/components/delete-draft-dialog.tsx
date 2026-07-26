"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { HiOutlineTrash, HiOutlineXMark } from "react-icons/hi2";

interface DeleteDraftDialogProps {
  open: boolean;
  caseReference?: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
  isSubmitting?: boolean;
}

export function DeleteDraftDialog({
  open,
  caseReference,
  onOpenChange,
  onConfirm,
  isSubmitting = false,
}: DeleteDraftDialogProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px]"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
        </Dialog.Overlay>
        <Dialog.Content asChild>
          <motion.div
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-5 shadow-2xl outline-none sm:p-6"
            initial={
              prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 8 }
            }
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <HiOutlineTrash aria-hidden="true" className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <Dialog.Title className="text-lg font-semibold text-foreground">
                  Delete {caseReference ?? "draft"}?
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                  This draft has not entered the clinical workflow. Deleting it
                  is permanent and cannot be undone.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  aria-label="Close delete draft dialog"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                  disabled={isSubmitting}
                  type="button"
                >
                  <HiOutlineXMark aria-hidden="true" className="size-5" />
                </button>
              </Dialog.Close>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <button
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                  disabled={isSubmitting}
                  type="button"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting}
                onClick={onConfirm}
                type="button"
              >
                <HiOutlineTrash aria-hidden="true" className="size-4" />
                {isSubmitting ? "Deleting…" : "Delete draft"}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
