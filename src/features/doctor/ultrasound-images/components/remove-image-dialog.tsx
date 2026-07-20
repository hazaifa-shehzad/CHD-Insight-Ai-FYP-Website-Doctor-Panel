"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { LuLoaderCircle, LuTrash2 } from "react-icons/lu";
import type { UltrasoundImageRecord } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface RemoveImageDialogProps {
  image: UltrasoundImageRecord | null;
  open: boolean;
  isRemoving: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function RemoveImageDialog({
  image,
  open,
  isRemoving,
  onOpenChange,
  onConfirm,
}: RemoveImageDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl border border-border bg-background p-6 shadow-2xl sm:bottom-auto sm:left-1/2 sm:right-auto sm:top-1/2 sm:w-[min(92vw,30rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl">
          <span className="flex size-11 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <LuTrash2 className="size-5" aria-hidden="true" />
          </span>
          <AlertDialog.Title className="mt-4 text-lg font-semibold text-foreground">
            Remove ultrasound image?
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
            {image?.displayName ?? "This image"} will be removed from the draft
            case. This action is unavailable after a finalized analysis.
          </AlertDialog.Description>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild>
              <button
                type="button"
                disabled={isRemoving}
                className="min-h-11 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
              >
                Keep image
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
              {isRemoving ? "Removing…" : "Remove image"}
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
