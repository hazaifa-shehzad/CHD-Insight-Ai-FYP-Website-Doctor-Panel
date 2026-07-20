import { FiLock, FiMessageSquare, FiShield } from "react-icons/fi";

import { CONTACT_PAGE_CONTENT } from "@/features/contact/constants/contact.constants";

export function ContactHero() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            <FiMessageSquare aria-hidden="true" />
            {CONTACT_PAGE_CONTENT.eyebrow}
          </p>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {CONTACT_PAGE_CONTENT.title}
          </h1>
          <p className="mt-6 text-pretty text-base leading-8 text-muted-foreground sm:text-lg">
            {CONTACT_PAGE_CONTENT.description}
          </p>
        </div>

        <div className="border border-border bg-card p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
              <FiShield aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-semibold text-foreground">Privacy-first contact</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Contact messages are intended for project communication only. Do not submit medical images, reports, patient names, record numbers, or urgent care requests.
              </p>
            </div>
          </div>
          <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-sm font-medium text-foreground">
            <FiLock aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
            {CONTACT_PAGE_CONTENT.responseTime}
          </p>
        </div>
      </div>
    </header>
  );
}
