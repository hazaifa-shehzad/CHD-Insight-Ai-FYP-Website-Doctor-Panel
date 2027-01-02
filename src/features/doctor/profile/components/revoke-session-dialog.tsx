"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { FiX } from "react-icons/fi";
import { toast } from "sonner";
import { useRevokeSession } from "@/features/doctor/profile/hooks/use-revoke-session";
import type { ActiveSession } from "@/features/doctor/profile/types/profile.types";
import {
  getSessionDescription,
  profileWriteError,
} from "@/features/doctor/profile/utils/profile.utils";
import { ApiError } from "@/lib/api-error";

interface RevokeSessionDialogProps {
  session: ActiveSession | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RevokeSessionDialog({
  session,
  open,
  onOpenChange,
}: RevokeSessionDialogProps) {
  const mutation = useRevokeSession();
  const close = () => {
    mutation.reset();
    onOpenChange(false);
  };
  const handleRevoke = () => {
    if (!session || mutation.isPending) return;
    mutation.mutate(
      { sessionId: session.id },
      {
        onSuccess: () => {
          toast.success("The session was ended.");
          close();
        },
      },
    );
  };
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && !mutation.isPending) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border bg-card p-6 shadow-xl focus:outline-none">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-lg font-semibold text-card-foreground">
                Revoke this session?
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-sm leading-6 text-muted-foreground">
                {session
                  ? `${session.deviceName} · ${getSessionDescription(session)} will be signed out and must authenticate again.`
                  : "The selected session will be signed out."}
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close dialog"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FiX aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>
          {mutation.error ? (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {mutation.error instanceof ApiError
                ? profileWriteError(mutation.error)
                : "The session could not be ended. Try again."}
            </p>
          ) : null}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Dialog.Close asChild>
              <button
                type="button"
                disabled={mutation.isPending}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                Cancel
              </button>
            </Dialog.Close>
            <button
              type="button"
              onClick={handleRevoke}
              disabled={!session || mutation.isPending}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-semibold text-destructive-foreground transition hover:bg-destructive/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
            >
              {mutation.isPending ? "Revoking…" : "Revoke session"}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
