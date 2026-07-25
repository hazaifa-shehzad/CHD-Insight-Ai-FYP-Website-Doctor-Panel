import { FiFileText, FiInfo } from "react-icons/fi";

import { LimitationSection } from "@/features/disclaimer/components/limitation-section";
import { MedicalDisclaimer } from "@/features/disclaimer/components/medical-disclaimer";
import { disclaimerPageContent, disclaimerSections } from "@/features/disclaimer/content";

export function DisclaimerScreen() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              <FiFileText aria-hidden="true" />
              {disclaimerPageContent.eyebrow}
            </p>
            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {disclaimerPageContent.title}
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
              {disclaimerPageContent.description}
            </p>
          </div>
        </div>
      </header>

      <section className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <MedicalDisclaimer />
        </div>
      </section>

      <LimitationSection />

      <section className="border-t border-border bg-muted/30 py-16 sm:py-20" aria-labelledby="responsible-use-title">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-8">
          <div>
            <span className="flex size-11 items-center justify-center bg-primary/10 text-primary">
              <FiInfo aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-primary">Responsible use</p>
            <h2 id="responsible-use-title" className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Additional conditions for research access
            </h2>
          </div>

          <div className="divide-y divide-border border-y border-border bg-card px-5 sm:px-7">
            {disclaimerSections.map((section) => (
              <article key={section.id} id={section.id} className="scroll-mt-24 py-7" aria-labelledby={`${section.id}-title`}>
                <h3 id={`${section.id}-title`} className="text-xl font-semibold text-foreground">{section.title}</h3>
                <div className="mt-3 space-y-3 leading-7 text-muted-foreground">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {section.items?.length ? (
                  <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                    {section.items.map((item) => (
                      <li key={item} className="border border-border bg-muted/50 p-3 text-sm font-medium text-foreground">
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
