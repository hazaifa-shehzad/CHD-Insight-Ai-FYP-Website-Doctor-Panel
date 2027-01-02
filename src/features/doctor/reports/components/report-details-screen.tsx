"use client";

import { motion, useReducedMotion } from "motion/react";
import { HiArrowPath, HiOutlineExclamationCircle } from "react-icons/hi2";

import { ApiError } from "@/lib/api-error";
import { useReport } from "../hooks/use-report";
import { ReportHeader } from "./report-header";
import { ReportPreview } from "./report-preview";
import { ReportsSkeleton } from "./reports-skeleton";

interface ReportDetailsScreenProps {
  reportId: string;
  onBack: () => void;
  onOpenReport: (reportId: string) => void;
}

export function ReportDetailsScreen({
  reportId,
  onBack,
  onOpenReport,
}: ReportDetailsScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const query = useReport(reportId);

  if (query.isPending || (query.isError && query.isFetching)) {
    return <ReportsSkeleton />;
  }

  if (query.isError) {
    const { title, description } = describeProblem(query.error);
    return (
      <section className="rounded-xl border border-destructive/25 bg-destructive/5 p-6 text-center">
        <HiOutlineExclamationCircle
          aria-hidden="true"
          className="mx-auto size-8 text-destructive"
        />
        <h1 className="mt-3 text-lg font-semibold text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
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
    <div className="space-y-6 pb-10">
      <motion.div {...animation} transition={{ duration: 0.35 }}>
        <ReportHeader
          report={query.data}
          onBack={onBack}
          onOpenReport={onOpenReport}
        />
      </motion.div>
      <motion.div {...animation} transition={{ duration: 0.35, delay: 0.08 }}>
        <ReportPreview report={query.data} />
      </motion.div>
    </div>
  );
}

function describeProblem(error: unknown) {
  const status = error instanceof ApiError ? error.status : undefined;
  if (status === 403 || status === 404)
    return {
      title: "Report not found",
      description:
        "This report does not exist, or you do not have access to it.",
    };
  if (status === 409)
    return {
      title: "This report is not available",
      description: "It was not finished. Open the report list for its status.",
    };
  if (error instanceof ApiError && error.kind !== "invalid")
    return {
      title: "Report could not be loaded",
      description:
        "The server could not be reached or is busy. Try again in a moment.",
    };
  return {
    title: "Report could not be verified",
    description:
      "The saved record is incomplete or does not match, so it is not shown.",
  };
}
