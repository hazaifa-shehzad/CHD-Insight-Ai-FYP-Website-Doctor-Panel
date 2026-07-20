"use client";

import { motion, useReducedMotion } from "motion/react";
import { HiArrowPath, HiOutlineExclamationCircle } from "react-icons/hi2";

import { useReport } from "../hooks/use-report";
import { ReportHeader } from "./report-header";
import { ReportPreview } from "./report-preview";
import { ReportsSkeleton } from "./reports-skeleton";

interface ReportDetailsScreenProps {
  reportId: string;
  onBack: () => void;
}

export function ReportDetailsScreen({
  reportId,
  onBack,
}: ReportDetailsScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const query = useReport(reportId);

  if (query.isPending) {
    return <ReportsSkeleton />;
  }

  if (query.isError || !query.data) {
    return (
      <section className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center">
        <HiOutlineExclamationCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 text-lg font-semibold text-foreground">
          Report could not be loaded
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The report may have been removed or the request failed.
        </p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Back to reports
          </button>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <HiArrowPath aria-hidden="true" className="size-4" />
            Retry
          </button>
        </div>
      </section>
    );
  }

  const animation = prefersReducedMotion
    ? undefined
    : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 } };

  return (
    <main className="space-y-6 pb-10">
      <motion.div {...animation} transition={{ duration: 0.35 }}>
        <ReportHeader report={query.data} onBack={onBack} />
      </motion.div>
      <motion.div {...animation} transition={{ duration: 0.35, delay: 0.08 }}>
        <ReportPreview report={query.data} />
      </motion.div>
    </main>
  );
}
