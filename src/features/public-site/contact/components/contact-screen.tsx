import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactHero } from "@/features/contact/components/contact-hero";
import { ContactInformation } from "@/features/contact/components/contact-information";
import { UniversityInformation } from "@/features/contact/components/university-information";

export function ContactScreen() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <ContactHero />
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="space-y-8">
            <ContactInformation />
            <UniversityInformation />
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
