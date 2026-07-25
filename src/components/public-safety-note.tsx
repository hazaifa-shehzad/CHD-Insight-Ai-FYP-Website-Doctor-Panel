import { FiShield } from "react-icons/fi";

export function PublicSafetyNote() {
  return (
    <aside className="border-y border-border bg-muted/25 py-5" aria-label="Safety statement">
      <p className="mx-auto flex max-w-7xl items-center gap-3 px-4 text-sm leading-6 text-muted-foreground sm:px-6 lg:px-8">
        <FiShield className="size-5 shrink-0 text-primary" aria-hidden="true" />
        CHD Insight AI is a research prototype for clinical decision support. It does not provide a diagnosis or replace qualified specialist assessment.
      </p>
    </aside>
  );
}
