import type { PrivacySectionContent } from "@/features/privacy/types/privacy.types";

interface PrivacySectionProps {
  readonly section: PrivacySectionContent;
}

export function PrivacySection({ section }: PrivacySectionProps) {
  return (
    <section
      id={section.id}
      className="scroll-mt-28"
      aria-labelledby={`${section.id}-title`}
    >
      <h2
        id={`${section.id}-title`}
        className="text-2xl font-bold tracking-[-0.02em] sm:text-3xl"
      >
        {section.title}
      </h2>
      {section.summary ? (
        <p className="mt-2 text-lg text-muted-foreground">{section.summary}</p>
      ) : null}
      <div className="mt-4 space-y-4 text-lg leading-8">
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
      {section.notice ? (
        <p className="mt-6 rounded-lg bg-muted p-5 font-semibold leading-7">
          {section.notice}
        </p>
      ) : null}
    </section>
  );
}
