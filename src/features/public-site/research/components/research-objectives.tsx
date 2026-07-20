import { FiCheckCircle, FiTarget } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { researchObjectives } from "@/features/research/content";

export function ResearchObjectives() {
  return (
    <section id={RESEARCH_SECTION_IDS.objectives} className="scroll-mt-24 border-y border-border bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Research objectives</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Questions that guide the experimental programme
          </h2>
          <p className="mt-5 text-base leading-8 text-muted-foreground">
            Each objective is evaluated independently before the project draws conclusions about the value of multimodal fusion.
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border lg:grid-cols-2">
          {researchObjectives.map((objective, index) => (
            <article key={objective.title} className="bg-card p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center bg-primary/10 text-primary">
                  <FiTarget aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold tabular-nums text-muted-foreground">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">{objective.title}</h3>
              <p className="mt-3 leading-7 text-muted-foreground">{objective.description}</p>
              <ul className="mt-5 space-y-2.5" aria-label={`${objective.title} expected outcomes`}>
                {objective.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2.5 text-sm text-foreground">
                    <FiCheckCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{outcome}</span>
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
