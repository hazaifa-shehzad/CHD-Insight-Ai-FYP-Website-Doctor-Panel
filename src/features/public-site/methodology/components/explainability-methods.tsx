import { FiEye, FiInfo } from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { explainabilityMethods } from "@/features/methodology/content";

export function ExplainabilityMethods() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.explainability} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <span className="flex size-11 items-center justify-center bg-primary/10 text-primary">
              <FiEye aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-primary">Explainability methods</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Explanations designed for review, not reassurance
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              Each method answers a different question. Visual and feature attributions are checked against error cases and must not be interpreted as proof of clinical causality.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {explainabilityMethods.map((method) => (
              <article key={method.title} className="border border-border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-primary">{method.modality}</span>
                  <FiInfo aria-hidden="true" className="text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{method.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{method.description}</p>
                <div className="mt-4 border-l-2 border-primary pl-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Produced output</p>
                  <p className="mt-1 text-sm text-foreground">{method.output}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
