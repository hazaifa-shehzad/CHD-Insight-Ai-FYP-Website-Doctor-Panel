import { ContactForm } from "@/features/contact/components/contact-form";
import { ContactHero } from "@/features/contact/components/contact-hero";
import { ContactInformation } from "@/features/contact/components/contact-information";

export function ContactScreen() {
  return (
    <main className="bg-background text-foreground">
      <ContactHero />
      <div className="mx-auto grid w-full max-w-7xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-10 lg:py-[clamp(3rem,10svh,7rem)]">
        <ContactInformation />
        <ContactForm />
      </div>
    </main>
  );
}
