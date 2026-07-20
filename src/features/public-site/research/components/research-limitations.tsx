import { FiAlertTriangle, FiArrowRight } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { researchLimitations } from "@/features/research/content";

export function ResearchLimitations() {
  return (
    <section id={RESEARCH_SECTION_IDS.limitations} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Research limitations</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Constraints are part of the result, not an afterthought
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">
            Limitations are documented alongside planned mitigations so that performance claims remain proportionate to the evidence.
          </p>
        </div>

        <div className="mt-10 divide-y divide-border border-y border-border">
          {researchLimitations.map((limitation) => (
            <article key={limitation.title} className="grid gap-5 py-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center bg-destructive/10 text-destructive">
                  <FiAlertTriangle aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{limitation.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{limitation.description}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 bg-muted/50 p-4">
                <FiArrowRight aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary">Mitigation approach</p>
                  <p className="mt-1 text-sm leading-6 text-foreground">{limitation.mitigation}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
