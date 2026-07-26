"use client";

import { usePathname, useSearchParams } from "next/navigation";

import { CaseRecordNavigation } from "./case-record-navigation";
import { CaseStepNavigation } from "./case-step-navigation";

const WORKFLOW_ONLY_SEGMENTS = ["/edit", "/review", "/images"] as const;

export function CaseNavigation({ caseId }: { caseId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isWorkflow =
    searchParams.get("workflow") === "1" ||
    WORKFLOW_ONLY_SEGMENTS.some((segment) => pathname.endsWith(segment));

  return isWorkflow ? (
    <CaseStepNavigation caseId={caseId} />
  ) : (
    <CaseRecordNavigation caseId={caseId} />
  );
}
