import { FiCheckCircle, FiClipboard } from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { evaluationPhases } from "@/features/methodology/content";

export function EvaluationProcess() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.evaluation} className="scroll-mt-24 border-y border-border bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Evaluation process</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              A staged review before conclusions are accepted
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              Evaluation begins before training and continues through calibration, error analysis, and subgroup review.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <FiClipboard aria-hidden="true" className="text-primary" />
            Same protocol for all model candidates
          </div>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {evaluationPhases.map((phase) => (
            <article key={phase.phase} className="border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center bg-primary text-sm font-semibold text-primary-foreground">{phase.phase}</span>
                <h3 className="text-lg font-semibold text-foreground">{phase.title}</h3>
              </div>
              <p className="mt-4 leading-7 text-muted-foreground">{phase.description}</p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-3">
                {phase.checks.map((check) => (
                  <li key={check} className="flex items-start gap-2 bg-muted/50 p-3 text-xs font-medium leading-5 text-foreground">
                    <FiCheckCircle aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                    {check}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
