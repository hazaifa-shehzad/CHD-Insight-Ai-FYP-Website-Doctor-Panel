"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiAlertCircle, FiCheck } from "react-icons/fi";

import { CASE_ROUTES } from "@/features/cases/constants/case.constants";
import { useCase } from "@/features/cases/hooks/use-case";
import { useClinicalData } from "@/features/clinical-data/hooks/use-clinical-data";
import { useUltrasoundImages } from "@/features/ultrasound-images/hooks/use-ultrasound-images";
import { isImageEligibleForAnalysis } from "@/features/doctor/ultrasound-images/utils/is-image-eligible-for-analysis";

export type CaseStepState =
  "current" | "completed" | "incomplete" | "error" | "locked";

type StepId =
  "information" | "clinical" | "uploads" | "review" | "analysis" | "result";

interface WorkflowStep {
  id: StepId;
  label: string;
  segment: string;
  href: string;
  state: CaseStepState;
}

const markStyles: Record<CaseStepState, string> = {
  current: "border-primary bg-primary text-primary-foreground",
  completed: "border-primary bg-card text-primary group-hover:bg-muted",
  incomplete: "border-input bg-card text-foreground group-hover:bg-muted",
  error: "border-destructive bg-card text-destructive",
  locked: "border-border bg-muted text-muted-foreground",
};

const labelStyles: Record<CaseStepState, string> = {
  current: "text-primary-strong",
  completed: "text-foreground group-hover:underline",
  incomplete: "text-foreground group-hover:underline",
  error: "text-destructive group-hover:underline",
  locked: "text-muted-foreground",
};

const stateNames: Record<CaseStepState, string> = {
  current: "Current step",
  completed: "Completed",
  incomplete: "To do",
  error: "Needs attention",
  locked: "Locked until the earlier steps are done",
};

/** The case steps in order, joined by a line that fills as they are finished. */
function WorkflowNavigation({ steps }: { steps: ReadonlyArray<WorkflowStep> }) {
  const current = steps.findIndex(({ state }) => state === "current");

  return (
    <nav
      aria-label="Case workflow"
      className="mb-6 min-w-0 rounded-xl border border-border bg-card px-2 py-4 shadow-sm sm:px-4"
    >
      <ol className="grid min-w-0 grid-cols-6">
        {steps.map((step, index) => {
          const content = (
            <>
              <span
                className={`relative grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-bold transition-colors ${markStyles[step.state]}`}
              >
                {step.state === "completed" ? (
                  <FiCheck
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={3}
                  />
                ) : step.state === "error" ? (
                  <FiAlertCircle aria-hidden="true" className="size-4" />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={`mt-2 hidden text-center text-sm font-semibold leading-tight underline-offset-4 md:block ${labelStyles[step.state]}`}
              >
                {step.label}
              </span>
              <span className="sr-only">
                <span className="md:hidden">{step.label}. </span>
                {stateNames[step.state]}
              </span>
            </>
          );
          const itemClassName =
            "group relative flex min-h-11 flex-col items-center rounded-lg px-1";

          return (
            <li key={step.id} className="relative min-w-0">
              {index > 0 ? (
                <span
                  aria-hidden="true"
                  className={`absolute right-[calc(50%+1.375rem)] top-[1.0625rem] h-0.5 w-[calc(100%-2.75rem)] ${
                    steps[index - 1].state === "completed"
                      ? "bg-primary"
                      : "bg-border"
                  }`}
                />
              ) : null}
              {step.state === "locked" ? (
                <span
                  aria-disabled="true"
                  className={`${itemClassName} cursor-not-allowed`}
                  title="Finish the earlier steps first"
                >
                  {content}
                </span>
              ) : (
                <Link
                  aria-current={step.state === "current" ? "step" : undefined}
                  className={`${itemClassName} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
                  href={step.href}
                >
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      {current >= 0 ? (
        <p aria-hidden="true" className="mt-2 px-2 text-sm md:hidden">
          Step {current + 1} of {steps.length}:{" "}
          <strong className="font-semibold">{steps[current].label}</strong>
        </p>
      ) : null}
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

export function CaseStepNavigation({
  caseId,
  activeStep,
}: {
  caseId: string;
  /** For pages outside /doctor/cases, where the address doesn't name the step. */
  activeStep?: StepId;
}) {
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
    activeStep ??
    (pathname.startsWith(`${base}/images`)
      ? "uploads"
      : (definitions.find(({ segment }) =>
          pathname.startsWith(`${base}/${segment}`),
        )?.id ?? "information"));
  const clinicalComplete = clinicalQuery.data?.data?.status === "complete";
  const status = caseQuery.data?.status;
  const uploadsComplete =
    !!imagesQuery.data?.length &&
    imagesQuery.data.every(isImageEligibleForAnalysis);
  const reviewComplete = status === "processing" || status === "completed";
  const analysisComplete = status === "completed";
  const resultComplete = status === "completed";

  const getState = (id: StepId): CaseStepState => {
    if (id === activeId) return "current";
    if (id === "information" && caseQuery.isError) return "error";
    if (id === "clinical" && clinicalQuery.isError) return "error";
    if (id === "uploads" && imagesQuery.isError) return "error";
    if (id === "analysis" && status === "failed") return "error";
    if (id === "information")
      return caseQuery.data ? "completed" : "incomplete";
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
    if (id === "review")
      return reviewComplete
        ? "completed"
        : caseQuery.data
          ? "incomplete"
          : "locked";
    if (id === "analysis")
      return analysisComplete
        ? "completed"
        : reviewComplete || status === "ready_for_analysis"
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
