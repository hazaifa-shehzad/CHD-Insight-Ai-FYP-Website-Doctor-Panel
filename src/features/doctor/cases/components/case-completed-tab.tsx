"use client";

import type { ReactNode } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

import { useCase } from "@/features/cases/hooks/use-case";

export function CaseCompletedTab({
  caseId,
  children,
  emptyTitle,
  emptyDescription,
}: {
  caseId: string;
  children: ReactNode;
  emptyTitle: string;
  emptyDescription: string;
}) {
  const caseQuery = useCase(caseId);

  if (caseQuery.isPending) {
    return (
      <div
        aria-label="Loading case content"
        className="space-y-4"
        role="status"
      >
        <div className="h-28 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (caseQuery.isError || !caseQuery.data) {
    return (
      <section
        className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center"
        role="alert"
      >
        <FiAlertCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 font-semibold text-foreground">
          Case content could not be loaded
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Confirm that this case is available, then try again.
        </p>
        <button
          className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold"
          onClick={() => void caseQuery.refetch()}
          type="button"
        >
          <FiRefreshCw aria-hidden="true" />
          Retry
        </button>
      </section>
    );
  }

  if (caseQuery.data.status !== "completed") {
    return (
      <section className="rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <h1 className="font-semibold text-foreground">{emptyTitle}</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          {emptyDescription}
        </p>
      </section>
    );
  }

  return children;
}
