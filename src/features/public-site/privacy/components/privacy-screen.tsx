import { PageHeader } from "@/components/ui/page-header";
import { PrivacyNavigation } from "@/features/privacy/components/privacy-navigation";
import { PrivacySection } from "@/features/privacy/components/privacy-section";
import {
  privacyPageContent,
  privacySections,
} from "@/features/privacy/content";

export function PrivacyScreen() {
  return (
    <main
      id="privacy-top"
      className="scroll-mt-24 bg-background text-foreground"
    >
      <PageHeader
        title={privacyPageContent.title}
        description={privacyPageContent.description}
        aside={
          <div className="rounded-xl bg-card p-6 sm:p-8">
            <p className="font-semibold leading-7">
              {privacyPageContent.importantNotice}
            </p>
            <p className="mt-4 text-muted-foreground">
              Effective date: {privacyPageContent.effectiveDate}
            </p>
          </div>
        }
      />
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16 lg:px-10 lg:py-[clamp(3rem,10svh,7rem)]">
        <PrivacyNavigation />
        <article className="min-w-0 max-w-3xl space-y-16">
          {privacySections.map((section) => (
            <PrivacySection key={section.id} section={section} />
          ))}
        </article>
      </div>
    </main>
  );
}
