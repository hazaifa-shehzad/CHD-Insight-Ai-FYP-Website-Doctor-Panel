"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useContext, useRef } from "react";
import { toast } from "sonner";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { buttonStyles } from "@/components/ui/button-styles";
import { CASE_ROUTES } from "../constants/case.constants";
import { useCreateCaseRevision } from "../hooks/use-create-case-revision";
import { useRestoreCase } from "../hooks/use-restore-case";
import type { ClinicalCase } from "../types/case.types";
import { caseError, uncertainWrite } from "../utils/case-errors";
import { getCaseStatusLabel } from "../utils/case-status.utils";

export function CaseActionDialog({
  action,
  clinicalCase,
  onClose,
}: {
  action: "revision" | "restore";
  clinicalCase: ClinicalCase;
  onClose: () => void;
}) {
  const visible = useContext(WorkspaceVisible);
  const router = useRouter();
  const reduced = useReducedMotion();
  const locked = useRef(false);
  const restore = useRestoreCase();
  const revision = useCreateCaseRevision();
  const revising = action === "revision";
  const mutation = revising ? revision : restore;
  const title = revising ? "Create revision" : "Restore case";

  function confirm() {
    if (locked.current) return;
    locked.current = true;
    mutation.mutate(clinicalCase.id, {
      onSuccess: (saved) => {
        toast.success(
          revising
            ? "Draft revision created."
            : "Case restored as " + getCaseStatusLabel(saved.status) + ".",
        );
        onClose();
        if (revising) router.push(CASE_ROUTES.details(saved.id));
      },
      onError: () => {
        locked.current = false;
      },
    });
  }

  return (
    <Dialog.Root
      open={visible}
      onOpenChange={(open) => {
        if (!open && !locked.current) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content asChild>
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-xl border border-border bg-card p-6 shadow-xl"
          >
            <Dialog.Title className="text-lg font-semibold">
              {title}?
            </Dialog.Title>
            <p className="mt-1 break-all text-sm">
              {clinicalCase.caseReference}
            </p>
            <Dialog.Description className="mt-3 text-sm leading-6 text-muted-foreground">
              {revising
                ? "The original stays unchanged. The new draft copies only the study date, referring clinician, facility, priority and case notes. Clinical records, files, analyses, reports, consent and approvals stay with the original."
                : "This removes the case from the archive and keeps its history. A previously ready case returns to draft for a new readiness check."}
            </Dialog.Description>
            {mutation.isError && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {caseError(mutation.error, true)}
              </p>
            )}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Dialog.Close
                disabled={mutation.isPending}
                className={buttonStyles.secondary}
              >
                Cancel
              </Dialog.Close>
              <button
                type="button"
                onClick={confirm}
                className={buttonStyles.primary}
                disabled={
                  mutation.isPending ||
                  (mutation.isError && uncertainWrite(mutation.error))
                }
              >
                {mutation.isPending ? "Please wait…" : title}
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
