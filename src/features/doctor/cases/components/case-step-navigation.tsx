"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiAlertCircle, FiCheck, FiCircle } from "react-icons/fi";

const steps = [
  { id: "information", label: "Case Information", segment: "" },
  { id: "clinical", label: "Clinical Data", segment: "clinical-data" },
  { id: "uploads", label: "Uploads", segment: "uploads" },
  { id: "review", label: "Review", segment: "review" },
  { id: "analysis", label: "Analysis", segment: "analysis" },
  { id: "result", label: "Result", segment: "result" },
] as const;

interface CaseStepNavigationProps {
  caseId: string;
  errorSteps?: ReadonlyArray<(typeof steps)[number]["id"]>;
}

export function CaseStepNavigation({
  caseId,
  errorSteps = [],
}: CaseStepNavigationProps) {
  const pathname = usePathname();
  const base = `/doctor/cases/${encodeURIComponent(caseId)}`;
  const activeIndex = Math.max(
    0,
    steps.findIndex(({ segment }) =>
      segment ? pathname.startsWith(`${base}/${segment}`) : pathname === base,
    ),
  );

  return (
    <nav
      aria-label="Case workflow"
      className="mb-6 w-full max-w-full overflow-x-auto rounded-xl border border-border bg-card p-2 shadow-sm [contain:paint]"
    >
      <ol className="flex min-w-max items-center gap-1">
        {steps.map((step, index) => {
          const active = index === activeIndex;
          const completed = index < activeIndex;
          const error = errorSteps.includes(step.id);
          const eligible = index <= activeIndex;
          const href = step.segment ? `${base}/${step.segment}` : base;
          const Icon = error ? FiAlertCircle : completed ? FiCheck : FiCircle;
          const content = (
            <>
              <span
                className={`grid size-7 shrink-0 place-items-center rounded-full border ${
                  error
                    ? "border-destructive/30 bg-destructive/10 text-destructive"
                    : active
                      ? "border-primary bg-primary text-primary-foreground"
                      : completed
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-border bg-muted text-muted-foreground"
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
              </span>
              <span>{step.label}</span>
            </>
          );

          return (
            <li key={step.id} className="flex items-center gap-1">
              {eligible ? (
                <Link
                  href={href}
                  aria-current={active ? "step" : undefined}
                  className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition ${
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground/60"
                >
                  {content}
                </span>
              )}
              {index < steps.length - 1 ? (
                <span className="h-px w-4 bg-border" aria-hidden="true" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
