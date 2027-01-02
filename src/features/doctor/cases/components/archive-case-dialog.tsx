"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { HiOutlineArchiveBox, HiOutlineXMark } from "react-icons/hi2";

import {
  archiveCaseSchema,
  type ArchiveCaseFormValues,
} from "@/features/cases/schemas/case.schema";

import { useContext, useRef } from "react";
import { toast } from "sonner";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { useArchiveCase } from "../hooks/use-archive-case";
import type { ClinicalCase } from "../types/case.types";
import { caseError } from "../utils/case-errors";

export function ArchiveCaseDialog({
  clinicalCase,
  onClose,
}: {
  clinicalCase: ClinicalCase;
  onClose: () => void;
}) {
  const open = useContext(WorkspaceVisible);
  const locked = useRef(false);
  const mutation = useArchiveCase();
  const isSubmitting = mutation.isPending;
  const prefersReducedMotion = useReducedMotion();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ArchiveCaseFormValues>({
    resolver: zodResolver(archiveCaseSchema),
    defaultValues: { reason: "" },
  });

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !isSubmitting) {
      onClose();
    }
  };

  return (
    <Dialog.Root onOpenChange={handleOpenChange} open={open}>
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
            aria-describedby="archive-case-description"
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-5 shadow-2xl outline-none sm:p-6"
            initial={
              prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 8 }
            }
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800  ">
                <HiOutlineArchiveBox aria-hidden="true" className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <Dialog.Title className="text-lg font-semibold text-foreground">
                  Archive{" "}
                  <span className="break-all">
                    {clinicalCase.caseReference}
                  </span>
                  ?
                </Dialog.Title>
                <Dialog.Description
                  className="mt-1 text-sm leading-6 text-muted-foreground"
                  id="archive-case-description"
                >
                  The case will be removed from active clinical workflows but
                  retained for audit history.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  aria-label="Close archive dialog"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                  disabled={isSubmitting}
                  type="button"
                >
                  <HiOutlineXMark aria-hidden="true" className="size-5" />
                </button>
              </Dialog.Close>
            </div>

            <form
              className="mt-5"
              noValidate
              onSubmit={(event) =>
                void handleSubmit(({ reason }) => {
                  if (locked.current) return;
                  locked.current = true;
                  mutation.mutate(
                    { caseId: clinicalCase.id, input: { reason } },
                    {
                      onSuccess: () => {
                        toast.success("Case archived.");
                        onClose();
                      },
                      onError: () => {
                        locked.current = false;
                      },
                    },
                  );
                })(event)
              }
            >
              {mutation.isError && (
                <p role="alert" className="text-sm text-destructive">
                  {caseError(mutation.error, true)}
                </p>
              )}
              <label className="grid gap-1.5" htmlFor="archive-reason">
                <span className="text-sm font-medium text-foreground">
                  Archive reason
                </span>
                <textarea
                  {...register("reason")}
                  aria-describedby={
                    errors.reason ? "archive-reason-error" : undefined
                  }
                  aria-invalid={Boolean(errors.reason)}
                  className="min-h-28 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSubmitting}
                  id="archive-reason"
                  placeholder="Explain why this case is being archived"
                />
                {errors.reason?.message ? (
                  <span
                    className="text-xs font-medium text-destructive"
                    id="archive-reason-error"
                  >
                    {errors.reason.message}
                  </span>
                ) : null}
              </label>

              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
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
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 text-sm font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60  "
                  disabled={isSubmitting}
                  type="submit"
                >
                  <HiOutlineArchiveBox aria-hidden="true" className="size-4" />
                  {isSubmitting ? "Archiving…" : "Archive case"}
                </button>
              </div>
            </form>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
