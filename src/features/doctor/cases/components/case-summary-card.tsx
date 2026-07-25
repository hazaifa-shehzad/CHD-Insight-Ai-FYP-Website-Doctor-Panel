"use client";

import CountUp from "react-countup";
import {
  HiOutlineCalendarDays,
  HiOutlineDocumentText,
  HiOutlineHeart,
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
  compact?: boolean;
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
  compact = false,
}: CaseSummaryCardProps) {
  const progress = getCaseProgress(clinicalCase.status);
  const metrics = [
    {
      label: "Gestational age",
      value: clinicalCase.gestationalAgeWeeks,
      suffix: " weeks",
      icon: HiOutlineHeart,
    },
    {
      label: "Maternal age",
      value: clinicalCase.maternalAge,
      suffix: " years",
      icon: HiOutlineCalendarDays,
    },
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
          <p className="text-sm font-medium text-primary">
            {clinicalCase.caseNumber}
          </p>
          <h2
            className="mt-1 truncate text-xl font-semibold tracking-tight text-foreground"
            id={`case-summary-${clinicalCase.id}`}
          >
            {clinicalCase.patientIdentifier}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {clinicalCase.patientIdentifier} · Study{" "}
            {formatDate(clinicalCase.studyDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${getCaseStatusBadgeClasses(
              clinicalCase.status,
            )}`}
          >
            {getCaseStatusLabel(clinicalCase.status)}
          </span>
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getCasePriorityBadgeClasses(
              clinicalCase.priority,
            )}`}
          >
            {clinicalCase.priority}
          </span>
        </div>
      </div>

      <div
        className={`mt-6 grid gap-3 ${compact ? "grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4"}`}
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
                <span className="text-xs font-medium uppercase tracking-wide">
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

      {!compact ? (
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Case workflow</span>
            <span>{progress}%</span>
          </div>
          <div
            aria-label={`Case workflow is ${progress}% complete`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={progress}
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
