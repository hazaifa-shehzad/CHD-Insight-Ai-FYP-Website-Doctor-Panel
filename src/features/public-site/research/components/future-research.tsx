import { FiArrowUpRight, FiCompass } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { futureResearchDirections } from "@/features/research/content";

export function FutureResearch() {
  return (
    <section id={RESEARCH_SECTION_IDS.future} className="scroll-mt-24 border-t border-border bg-card py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <span className="flex size-11 items-center justify-center bg-primary/10 text-primary">
              <FiCompass aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-primary">Future research</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Evidence required before broader clinical use
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              Future work prioritises external evidence, specialist workflow evaluation, stronger interpretability, and lifecycle governance.
            </p>
          </div>

          <ol className="space-y-3">
            {futureResearchDirections.map((direction, index) => (
              <li key={direction.title} className="group border border-border bg-background p-5 transition hover:border-primary/30 hover:shadow-sm motion-reduce:transition-none">
                <div className="flex items-start gap-4">
                  <span className="text-sm font-semibold tabular-nums text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="font-semibold text-foreground">{direction.title}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                        {direction.stage}
                        <FiArrowUpRight aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{direction.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
