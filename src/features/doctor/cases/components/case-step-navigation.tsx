"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiAlertCircle,
  FiCheck,
  FiCircle,
  FiLock,
} from "react-icons/fi";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { useClinicalData } from "@/features/clinical-data/hooks/use-clinical-data";
import { useUltrasoundImages } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { isImageEligibleForAnalysis } from "@/features/doctor/ultrasound-images/utils/is-image-eligible-for-analysis";

export type CaseStepState =
  | "current"
  | "completed"
  | "incomplete"
  | "error"
  | "locked";

type StepId =
  | "information"
  | "clinical"
  | "uploads"
  | "review"
  | "analysis"
  | "result";

interface WorkflowStep {
  id: StepId;
  label: string;
  segment: string;
  href: string;
  state: CaseStepState;
}

const stepStyles: Record<CaseStepState, string> = {
  current: "border-primary bg-primary text-primary-foreground",
  completed: "border-primary/30 bg-primary/10 text-primary",
  incomplete: "border-border bg-background text-muted-foreground",
  error: "border-destructive/30 bg-destructive/10 text-destructive",
  locked: "border-border bg-muted text-muted-foreground/60",
};

const itemStyles: Record<CaseStepState, string> = {
  current: "bg-primary/10 text-primary",
  completed: "text-foreground hover:bg-muted",
  incomplete: "text-muted-foreground hover:bg-muted hover:text-foreground",
  error: "bg-destructive/5 text-destructive hover:bg-destructive/10",
  locked: "cursor-not-allowed text-muted-foreground/60",
};

function StepIcon({ state }: { state: CaseStepState }) {
  if (state === "completed") return <FiCheck aria-hidden="true" />;
  if (state === "error") return <FiAlertCircle aria-hidden="true" />;
  if (state === "locked") return <FiLock aria-hidden="true" />;
  return <FiCircle aria-hidden="true" />;
}

function WorkflowNavigation({ steps }: { steps: ReadonlyArray<WorkflowStep> }) {
  return (
    <nav
      aria-label="Case workflow"
      className="mb-6 min-w-0 rounded-xl border border-border bg-card p-2 shadow-sm"
    >
      <ol className="grid min-w-0 grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {steps.map((step) => {
          const content = (
            <>
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full border ${stepStyles[step.state]}`}
              >
                <span className="size-3.5">
                  <StepIcon state={step.state} />
                </span>
              </span>
              <span className="min-w-0">
                <span className="block truncate">{step.label}</span>
                <span className="block text-[11px] font-medium capitalize opacity-75">
                  {step.state}
                </span>
              </span>
            </>
          );

          return (
            <li key={step.id} className="min-w-0">
              {step.state === "locked" ? (
                <span
                  aria-disabled="true"
                  className={`flex min-h-12 min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold ${itemStyles.locked}`}
                >
                  {content}
                </span>
              ) : (
                <Link
                  aria-current={step.state === "current" ? "step" : undefined}
                  className={`flex min-h-12 min-w-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${itemStyles[step.state]}`}
                  href={step.href}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function NewCaseStepNavigation() {
  const steps: WorkflowStep[] = [
    {
      id: "information",
      label: "Case Information",
      segment: "new",
      href: CASE_ROUTES.new,
      state: "current",
    },
    ...(["clinical", "uploads", "review", "analysis", "result"] as const).map(
      (id) => ({
        id,
        label:
          id === "clinical"
            ? "Clinical Data"
            : id.charAt(0).toUpperCase() + id.slice(1),
        segment: id,
        href: CASE_ROUTES.new,
        state: "locked" as const,
      }),
    ),
  ];

  return <WorkflowNavigation steps={steps} />;
}

export function CaseStepNavigation({ caseId }: { caseId: string }) {
  const pathname = usePathname();
  const caseQuery = useCase(caseId);
  const clinicalQuery = useClinicalData(caseId);
  const imagesQuery = useUltrasoundImages(caseId);
  const base = CASE_ROUTES.details(caseId);
  const definitions = [
    {
      id: "information",
      label: "Case Information",
      segment: "edit",
      href: CASE_ROUTES.workflow.information(caseId),
    },
    {
      id: "clinical",
      label: "Clinical Data",
      segment: "clinical-data",
      href: CASE_ROUTES.workflow.clinicalData(caseId),
    },
    {
      id: "uploads",
      label: "Uploads",
      segment: "uploads",
      href: CASE_ROUTES.workflow.uploads(caseId),
    },
    {
      id: "review",
      label: "Review",
      segment: "review",
      href: CASE_ROUTES.workflow.review(caseId),
    },
    {
      id: "analysis",
      label: "Analysis",
      segment: "analysis",
      href: CASE_ROUTES.workflow.analysis(caseId),
    },
    {
      id: "result",
      label: "Result",
      segment: "result",
      href: CASE_ROUTES.workflow.result(caseId),
    },
  ] as const;
  const activeId =
    pathname.startsWith(`${base}/images`)
      ? "uploads"
      : (definitions.find(({ segment }) =>
          pathname.startsWith(`${base}/${segment}`),
        )?.id ?? "information");
  const clinicalComplete = clinicalQuery.data?.data?.status === "complete";
  const status = caseQuery.data?.status;
  const uploadsComplete = (imagesQuery.data?.data.filter(isImageEligibleForAnalysis).length ?? 0) > 0;
  const reviewComplete = status === "processing" || status === "completed";
  const analysisComplete = status === "processing" || status === "completed";
  const resultComplete = status === "completed";

  const getState = (id: StepId): CaseStepState => {
    if (id === activeId) return "current";
    if (id === "information" && caseQuery.isError) return "error";
    if (id === "clinical" && clinicalQuery.isError) return "error";
    if (id === "uploads" && imagesQuery.isError) return "error";
    if (id === "analysis" && status === "failed") return "error";
    if (id === "information") return caseQuery.data ? "completed" : "incomplete";
    if (id === "clinical")
      return clinicalComplete
        ? "completed"
        : caseQuery.data
          ? "incomplete"
          : "locked";
    if (id === "uploads")
      return uploadsComplete
        ? "completed"
        : clinicalComplete
          ? "incomplete"
          : "locked";
    if (id === "review") return clinicalComplete ? (reviewComplete ? "completed" : "incomplete") : "locked";
    if (id === "analysis")
      return analysisComplete
        ? "completed"
        : reviewComplete
          ? "incomplete"
          : "locked";
    return resultComplete ? "completed" : "locked";
  };

  return (
    <WorkflowNavigation
      steps={definitions.map((step) => ({ ...step, state: getState(step.id) }))}
    />
  );
}
