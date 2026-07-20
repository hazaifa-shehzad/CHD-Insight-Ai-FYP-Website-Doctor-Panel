"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineExclamationTriangle,
  HiOutlineXMark,
} from "react-icons/hi2";

import { CaseDetailsSkeleton } from "@/features/cases/components/case-details-skeleton";
import { CaseSummaryCard } from "@/features/cases/components/case-summary-card";
import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";

interface CaseDetailsDrawerProps {
  caseId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CaseDetailsDrawer({
  caseId,
  open,
  onOpenChange,
}: CaseDetailsDrawerProps) {
  const prefersReducedMotion = useReducedMotion();
  const caseQuery = useCase(open ? caseId : null);

  return (
    <Dialog.Root onOpenChange={onOpenChange} open={open}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[1px]"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            transition={{ duration: 0.18 }}
          />
        </Dialog.Overlay>
        <Dialog.Content asChild>
          <motion.aside
            animate={{ x: 0 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-border bg-background shadow-2xl outline-none"
            initial={prefersReducedMotion ? false : { x: "100%" }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          >
            <header className="flex min-h-16 items-center justify-between border-b border-border px-4 sm:px-6">
              <div>
                <Dialog.Title className="font-semibold text-foreground">
                  Case preview
                </Dialog.Title>
                <Dialog.Description className="text-xs text-muted-foreground">
                  Review key clinical information without leaving the case list.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  aria-label="Close case preview"
                  className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  type="button"
                >
                  <HiOutlineXMark aria-hidden="true" className="size-5" />
                </button>
              </Dialog.Close>
            </header>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {caseQuery.isPending ? <CaseDetailsSkeleton /> : null}
              {caseQuery.isError ? (
                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-center">
                  <HiOutlineExclamationTriangle
                    aria-hidden="true"
                    className="mx-auto size-7 text-destructive"
                  />
                  <p className="mt-2 font-semibold text-foreground">
                    Unable to load case details
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {caseQuery.error instanceof Error
                      ? caseQuery.error.message
                      : "An unexpected error occurred."}
                  </p>
                  <button
                    className="mt-4 inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    onClick={() => void caseQuery.refetch()}
                    type="button"
                  >
                    Try again
                  </button>
                </div>
              ) : null}
              {caseQuery.data ? (
                <div className="space-y-5">
                  <CaseSummaryCard clinicalCase={caseQuery.data} compact />
                  <section className="rounded-xl border border-border bg-card p-5">
                    <h3 className="font-semibold text-foreground">
                      Clinical overview
                    </h3>
                    <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">
                          Referring clinician
                        </dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {caseQuery.data.referringClinician}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Facility</dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {caseQuery.data.facility}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-muted-foreground">
                          Suspected CHD type
                        </dt>
                        <dd className="mt-1 font-medium text-foreground">
                          {caseQuery.data.suspectedChdType ?? "Not specified"}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-muted-foreground">
                          Clinical notes
                        </dt>
                        <dd className="mt-1 whitespace-pre-wrap leading-6 text-foreground">
                          {caseQuery.data.clinicalNotes ??
                            "No clinical notes added."}
                        </dd>
                      </div>
                    </dl>
                  </section>
                </div>
              ) : null}
            </div>

            {caseQuery.data ? (
              <footer className="border-t border-border p-4 sm:px-6">
                <Link
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  href={CASE_ROUTES.details(caseQuery.data.id)}
                >
                  Open full case
                  <HiOutlineArrowTopRightOnSquare
                    aria-hidden="true"
                    className="size-4"
                  />
                </Link>
              </footer>
            ) : null}
          </motion.aside>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
