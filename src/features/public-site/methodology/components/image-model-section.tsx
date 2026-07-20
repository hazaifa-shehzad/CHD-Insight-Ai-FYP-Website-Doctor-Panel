import { FiCheckCircle, FiImage, FiShield } from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { imageModelContent } from "@/features/methodology/content";

export function ImageModelSection() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.imageModel} className="scroll-mt-24 border-y border-border bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <div>
          <span className="flex size-12 items-center justify-center bg-primary/10 text-primary">
            <FiImage aria-hidden="true" className="size-6" />
          </span>
          <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-primary">{imageModelContent.eyebrow}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{imageModelContent.title}</h2>
          <p className="mt-5 leading-8 text-muted-foreground">{imageModelContent.description}</p>
          <p className="mt-6 border-l-4 border-primary bg-card px-4 py-3 text-sm leading-6 text-foreground shadow-sm">
            <span className="font-semibold">Architecture:</span> {imageModelContent.architecture}
          </p>

          <dl className="mt-6 divide-y divide-border border-y border-border">
            {imageModelContent.capabilities.map((capability) => (
              <div key={capability.label} className="grid gap-1 py-3 sm:grid-cols-[8rem_1fr]">
                <dt className="text-sm font-semibold text-muted-foreground">{capability.label}</dt>
                <dd className="text-sm text-foreground">{capability.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-5">
          <article className="border border-border bg-card p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-foreground">Processing sequence</h3>
            <ol className="mt-5 space-y-4">
              {imageModelContent.process.map((item, index) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <span className="flex size-6 shrink-0 items-center justify-center bg-primary/10 text-xs font-semibold text-primary">{index + 1}</span>
                  {item}
                </li>
              ))}
            </ol>
          </article>

          <article className="border border-border bg-background p-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
              <FiShield aria-hidden="true" className="text-primary" />
              Safeguards
            </h3>
            <ul className="mt-5 space-y-3">
              {imageModelContent.safeguards.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground">
                  <FiCheckCircle aria-hidden="true" className="mt-1 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
