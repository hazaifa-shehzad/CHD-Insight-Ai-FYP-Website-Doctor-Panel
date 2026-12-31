import { PageHeader } from "@/components/ui/page-header";
import { LimitationSection } from "@/features/disclaimer/components/limitation-section";
import { MedicalDisclaimer } from "@/features/disclaimer/components/medical-disclaimer";
import {
  disclaimerPageContent,
  disclaimerSections,
} from "@/features/disclaimer/content";

export function DisclaimerScreen() {
  return (
    <main className="bg-background text-foreground">
      <PageHeader
        title={disclaimerPageContent.title}
        description={disclaimerPageContent.description}
        aside={
          <p className="rounded-xl bg-white p-6 text-lg font-semibold leading-7 text-[#a51f30] sm:p-8">
            {disclaimerPageContent.emergencyNotice}
          </p>
        }
      />
      <MedicalDisclaimer />
      <LimitationSection />
      <section
        className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:px-10 lg:py-[clamp(3rem,10svh,7rem)]"
        aria-labelledby="responsible-use-title"
      >
        <h2
          id="responsible-use-title"
          className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl"
        >
          Conditions for research access
        </h2>
        <div className="space-y-14">
          {disclaimerSections.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="max-w-3xl scroll-mt-28"
              aria-labelledby={`${section.id}-title`}
            >
              <h3
                id={`${section.id}-title`}
                className="text-2xl font-bold tracking-[-0.02em]"
              >
                {section.title}
              </h3>
              <div className="mt-3 space-y-4 text-lg leading-8">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {section.items?.length ? (
                <ul className="mt-5 list-disc space-y-2 pl-5 text-lg leading-8 marker:text-primary">
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
