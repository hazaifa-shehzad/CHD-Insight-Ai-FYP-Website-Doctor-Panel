import { FiCalendar, FiLock, FiShield } from "react-icons/fi";

import { PrivacyNavigation } from "@/features/privacy/components/privacy-navigation";
import { PrivacySection } from "@/features/privacy/components/privacy-section";
import { privacyPageContent, privacySections } from "@/features/privacy/content";

export function PrivacyScreen() {
  return (
    <main id="privacy-top" className="min-h-screen scroll-mt-24 bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              <FiLock aria-hidden="true" />
              {privacyPageContent.eyebrow}
            </p>
            <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {privacyPageContent.title}
            </h1>
            <p className="mt-6 max-w-3xl text-base leading-8 text-muted-foreground sm:text-lg">
              {privacyPageContent.description}
            </p>
            <p className="mt-6 inline-flex items-center gap-2 border border-border bg-background px-3 py-2 text-sm font-medium text-muted-foreground">
              <FiCalendar aria-hidden="true" className="text-primary" />
              Effective date: {privacyPageContent.effectiveDate}
            </p>
          </div>

          <div className="mt-8 flex items-start gap-3 border-l-4 border-primary bg-primary/5 px-4 py-3 text-sm leading-6 text-foreground">
            <FiShield aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
            <p>{privacyPageContent.importantNotice}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:px-8 lg:py-16">
        <PrivacyNavigation />
        <article className="min-w-0 border border-border bg-card p-5 shadow-sm sm:p-8 lg:p-10">
          {privacySections.map((section) => (
            <PrivacySection key={section.id} section={section} />
          ))}
        </article>
      </div>
    </main>
  );
}
