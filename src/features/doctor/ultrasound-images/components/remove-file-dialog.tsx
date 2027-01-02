"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { LuLoaderCircle, LuTrash2 } from "react-icons/lu";
import { useContext } from "react";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";

interface RemoveFileDialogProps {
  kind: "image" | "document";
  title: string;
  description: string;
  open: boolean;
  isRemoving: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/** One confirmation for removing an ultrasound image or a supporting document. */
export function RemoveFileDialog({
  kind,
  title,
  description,
  open,
  isRemoving,
  onOpenChange,
  onConfirm,
}: RemoveFileDialogProps) {
  const visible = useContext(WorkspaceVisible);
  return (
    <AlertDialog.Root open={open && visible} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border border-border bg-background p-6 shadow-2xl sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(92vw,30rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
          <AlertDialog.Title className="mt-4 text-lg font-semibold text-foreground">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                disabled={isRemoving}
                className="min-h-11 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
              >
                Keep {kind}
              </button>
            </AlertDialog.Cancel>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isRemoving}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 disabled:opacity-60"
            >
              {isRemoving ? (
                <LuLoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <LuTrash2 className="size-4" aria-hidden="true" />
              )}
              {isRemoving ? "Removing…" : `Remove ${kind}`}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
