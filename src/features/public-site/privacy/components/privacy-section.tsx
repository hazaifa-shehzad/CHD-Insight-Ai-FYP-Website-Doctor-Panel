import { FiAlertCircle, FiCheckCircle } from "react-icons/fi";

import type { PrivacySectionContent } from "@/features/privacy/types/privacy.types";

interface PrivacySectionProps {
  readonly section: PrivacySectionContent;
}

export function PrivacySection({ section }: PrivacySectionProps) {
  return (
    <section id={section.id} className="scroll-mt-28 border-b border-border py-8 first:pt-0 last:border-b-0 last:pb-0" aria-labelledby={`${section.id}-title`}>
      {section.summary ? (
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">{section.summary}</p>
      ) : null}
      <h2 id={`${section.id}-title`} className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
        {section.title}
      </h2>

      <div className="mt-4 space-y-4 text-base leading-8 text-muted-foreground">
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {section.items?.length ? (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {section.items.map((item) => (
            <li key={item} className="flex items-start gap-2.5 border border-border bg-muted/30 p-3 text-sm leading-6 text-foreground">
              <FiCheckCircle aria-hidden="true" className="mt-1 shrink-0 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      ) : null}

      {section.notice ? (
        <div className="mt-5 flex items-start gap-3 border-l-4 border-primary bg-primary/5 px-4 py-3 text-sm leading-6 text-foreground">
          <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <p>{section.notice}</p>
        </div>
      ) : null}
    </section>
  );
}
