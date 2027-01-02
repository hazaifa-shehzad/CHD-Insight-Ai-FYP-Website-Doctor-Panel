"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useContext, useRef, useState } from "react";
import { HiArrowPath, HiXMark } from "react-icons/hi2";
import { toast } from "sonner";

import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import {
  RegenerationNotSaved,
  UnconfirmedRegeneration,
  useRegenerateReport,
} from "../hooks/use-regenerate-report";
import type { Report } from "../types/report.types";
import { reportWriteError } from "../utils/report.utils";

interface RegenerateReportDialogProps {
  report: Pick<Report, "id" | "analysisId">;
  onRegenerated: (reportId: string) => void;
}

export function RegenerateReportDialog({
  report,
  onRegenerated,
}: RegenerateReportDialogProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const visible = useContext(WorkspaceVisible);
  const regenerate = useRegenerateReport(report);
  const sending = useRef(false);
  const unconfirmed = regenerate.error instanceof UnconfirmedRegeneration;
  const problem = unconfirmed
    ? "The outcome is unknown. A new version may have been made. Check before you send another request."
    : regenerate.error instanceof RegenerationNotSaved
      ? "No new version was saved. You can try again."
      : regenerate.error
        ? reportWriteError(regenerate.error)
        : null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedReason = reason.trim();

    if (normalizedReason.length < 8) {
      toast.error("Add a brief reason with at least 8 characters");
      return;
    }

    if (sending.current) return;
    sending.current = true;
    try {
      const created = await regenerate.mutateAsync(normalizedReason);
      toast.success(`Report version ${created.reportVersion} created`);
      setReason("");
      setOpen(false);
      onRegenerated(created.id);
    } catch {
      // The dialog shows the reason and stays open.
    } finally {
      sending.current = false;
    }
  };

  return (
    <Dialog.Root
      open={open && visible}
      onOpenChange={(next) => {
        if (!regenerate.isPending) setOpen(next);
      }}
    >
      <Dialog.Trigger asChild>
        <button
          type="button"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <HiArrowPath aria-hidden="true" className="size-4" />
          Regenerate
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=open]:animate-in" />
        <Dialog.Content className="fixed inset-x-3 bottom-3 z-50 max-h-[calc(100vh-1.5rem)] overflow-y-auto rounded-2xl border border-border bg-background p-5 shadow-2xl focus:outline-none sm:left-1/2 sm:top-1/2 sm:bottom-auto sm:w-[min(92vw,520px)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-foreground">
                Regenerate report
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                A new PDF version is made from the same completed analysis and
                its saved data. Earlier versions are kept unchanged.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Close dialog"
              >
                <HiXMark aria-hidden="true" className="size-5" />
              </button>
            </Dialog.Close>
          </div>

          <form
            onSubmit={(event) => void handleSubmit(event)}
            className="mt-5 space-y-4"
          >
            <div>
              <label
                htmlFor="regeneration-reason"
                className="text-sm font-medium text-foreground"
              >
                Reason for regeneration
              </label>
              <textarea
                id="regeneration-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={4}
                maxLength={300}
                required
                className="mt-2 w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="For example: the stored PDF could not be opened."
              />
              <p className="mt-1 text-right text-xs text-muted-foreground">
                {reason.length}/300
              </p>
            </div>

            {problem ? (
              <p role="alert" className="text-sm leading-6 text-destructive">
                {problem}
              </p>
            ) : null}

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Dialog.Close asChild>
                <button
                  type="button"
                  disabled={regenerate.isPending}
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  Cancel
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={regenerate.isPending}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
              >
                <HiArrowPath aria-hidden="true" className="size-4" />
                {regenerate.isPending
                  ? "Working…"
                  : unconfirmed
                    ? "Check for the new version"
                    : "Regenerate report"}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
