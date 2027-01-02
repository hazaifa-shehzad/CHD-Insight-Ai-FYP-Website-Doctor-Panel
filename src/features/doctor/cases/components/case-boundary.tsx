"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { CASE_ROUTES } from "../constants/case.constants";
import { useCase } from "../hooks/use-case";
import { useContext } from "react";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { ApiError } from "@/lib/api-error";
import { caseError } from "../utils/case-errors";
import { CaseDetailsSkeleton } from "./case-details-skeleton";

// Resolve ownership before mounting any dependent tab or form.
export function CaseBoundary({
  caseId,
  children,
}: {
  caseId: string;
  children: ReactNode;
}) {
  const visible = useContext(WorkspaceVisible);
  const query = useCase(caseId);
  if (query.isPending) return <CaseDetailsSkeleton />;
  const error = query.error;
  // A temporary read failure after a write must not discard an unsaved edit.
  // Drop the entire subtree for access failures, missing cases and invalid replies.
  const hold =
    query.data &&
    error instanceof ApiError &&
    (error.kind === "network" ||
      error.kind === "timeout" ||
      error.status === 429 ||
      (error.status ?? 0) >= 500);
  return (
    <>
      {query.isError && (
        <section
          role="alert"
          className="space-y-4 rounded-xl border border-border bg-card px-5 py-10 text-center"
        >
          <h1 className="text-xl font-semibold">Unable to load case</h1>
          <p className="text-sm text-muted-foreground">
            {caseError(query.error)}
            {hold && " Anything you entered on this page is kept."}
          </p>
          <div className="flex justify-center gap-3">
            <Link className={buttonStyles.secondary} href={CASE_ROUTES.list}>
              Back to cases
            </Link>
            <button
              type="button"
              className={buttonStyles.primary}
              onClick={() => void query.refetch()}
            >
              Try again
            </button>
          </div>
        </section>
      )}
      {(!query.isError || hold) && (
        <div hidden={query.isError}>
          <WorkspaceVisible.Provider value={visible && !query.isError}>
            {children}
          </WorkspaceVisible.Provider>
        </div>
      )}
    </>
  );
}
