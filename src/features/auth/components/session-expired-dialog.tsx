"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { HiOutlineClock, HiOutlineLockClosed } from "react-icons/hi2";

import {
  AUTH_ROUTES,
  AUTH_STYLES,
} from "@/auth/constants/auth.constants";

interface SessionExpiredDialogProps {
  open: boolean;
  onReauthenticate?: () => void;
}

export function SessionExpiredDialog({
  open,
  onReauthenticate,
}: SessionExpiredDialogProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const handleReauthenticate = () => {
    if (onReauthenticate) {
      onReauthenticate();
      return;
    }

    router.replace(AUTH_ROUTES.login);
    router.refresh();
  };

  return (
    <AlertDialog.Root open={open}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay asChild>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
          />
        </AlertDialog.Overlay>

        <AlertDialog.Content asChild>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 border border-border bg-card p-6 text-card-foreground shadow-xl outline-none sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span className="inline-flex size-11 shrink-0 items-center justify-center bg-primary/10 text-primary ring-1 ring-primary/20">
                <HiOutlineClock className="size-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <AlertDialog.Title className="text-xl font-semibold tracking-tight">
                  Your session has expired
                </AlertDialog.Title>
                <AlertDialog.Description className="mt-2 text-sm leading-6 text-muted-foreground">
                  For security, your clinical session ended after a period of
                  inactivity. Sign in again to continue working.
                </AlertDialog.Description>
              </div>
            </div>

            <div className="mt-6 border border-border bg-muted/40 p-3 text-sm leading-6 text-muted-foreground">
              Unsaved server-side changes may need to be submitted again after
              authentication.
            </div>

            <div className="mt-6">
              <AlertDialog.Action asChild>
                <button
                  type="button"
                  className={AUTH_STYLES.primaryButton}
                  onClick={handleReauthenticate}
                >
                  <HiOutlineLockClosed className="size-5" aria-hidden="true" />
                  Sign in again
                </button>
              </AlertDialog.Action>
            </div>
          </motion.div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
