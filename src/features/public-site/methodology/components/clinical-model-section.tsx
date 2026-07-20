import { FiCheckCircle, FiDatabase, FiShield } from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { clinicalModelContent } from "@/features/methodology/content";

export function ClinicalModelSection() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.clinicalModel} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div className="order-2 space-y-5 lg:order-1">
          <article className="border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground">Clinical feature sequence</h3>
            <ol className="mt-5 space-y-4">
              {clinicalModelContent.process.map((item, index) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <span className="flex size-6 shrink-0 items-center justify-center bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
                  {item}
                </li>
              ))}
            </ol>
          </article>

          <article className="border border-border bg-muted/30 p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiShield aria-hidden="true" className="text-primary" />
              Feature governance
            </h3>
            <ul className="mt-5 space-y-3">
              {clinicalModelContent.safeguards.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
                  <FiCheckCircle aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <div className="order-1 lg:order-2">
          <span className="flex size-12 items-center justify-center bg-primary/10 text-primary">
            <FiDatabase aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-primary">{clinicalModelContent.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{clinicalModelContent.title}</h2>
          <p className="mt-5 leading-8 text-muted-foreground">{clinicalModelContent.description}</p>
          <p className="mt-6 border-l-4 border-primary bg-card px-4 py-3 text-sm leading-6 text-foreground shadow-sm">
            <span className="font-semibold">Architecture:</span> {clinicalModelContent.architecture}
          </p>

          <dl className="mt-6 divide-y divide-border border-y border-border">
            {clinicalModelContent.capabilities.map((capability) => (
              <div key={capability.label} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]">
                <dt className="text-sm font-semibold text-muted-foreground">{capability.label}</dt>
                <dd className="text-sm text-foreground">{capability.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
