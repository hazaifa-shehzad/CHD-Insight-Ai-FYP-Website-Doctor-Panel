"use client";

import CountUp from "react-countup";
import {
  HiOutlineDocumentText,
  HiOutlinePhoto,
} from "react-icons/hi2";

import type { ClinicalCase } from "@/features/cases/types/case.types";
import {
  getCasePriorityBadgeClasses,
  getCaseProgress,
  getCaseStatusBadgeClasses,
  getCaseStatusLabel,
} from "@/features/cases/utils/case-status.utils";

interface CaseSummaryCardProps {
  clinicalCase: ClinicalCase;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function CaseSummaryCard({
  clinicalCase,
}: CaseSummaryCardProps) {
  const progress = getCaseProgress(clinicalCase.status);
  const metrics = [
    {
      label: "Study images",
      value: clinicalCase.imageCount,
      suffix: "",
      icon: HiOutlinePhoto,
    },
    {
      label: "Workflow progress",
      value: progress,
      suffix: "%",
      icon: HiOutlineDocumentText,
    },
  ];

  return (
    <section
      aria-labelledby={`case-summary-${clinicalCase.id}`}
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2
            className="flex flex-wrap items-center gap-2 text-xl font-semibold tracking-tight text-foreground"
            id={`case-summary-${clinicalCase.id}`}
          >
            {clinicalCase.caseReference}
            <span
                className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
                  clinicalCase.status,
                )}`}
              >
                {getCaseStatusLabel(clinicalCase.status)}
              </span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Study {formatDate(clinicalCase.studyDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
              clinicalCase.priority,
            )}`}
          >
            {clinicalCase.priority}
          </span>
        </div>
      </div>

      <div
        className="mt-6 grid grid-cols-2 gap-3"
      >
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              className="rounded-lg border border-border bg-muted/30 p-4"
              key={metric.label}
            >
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon aria-hidden="true" className="size-4" />
                <span className="text-sm font-medium">
                  {metric.label}
                </span>
              </div>
              <p className="mt-2 text-xl font-semibold text-foreground">
                <CountUp duration={0.7} end={metric.value} preserveValue />
                {metric.suffix}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
