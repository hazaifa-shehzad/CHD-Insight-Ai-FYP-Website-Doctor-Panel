import { FiAlertTriangle } from "react-icons/fi";

import { supportedChdContent } from "@/features/supported-chd/content";

export function MedicalWarning() {
  const { warning } = supportedChdContent;

  return (
    <section className="border-t border-border/70 bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-4 rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] p-5 sm:p-6">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/[0.12] text-amber-700 dark:text-amber-300">
            <FiAlertTriangle aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h2 className="font-semibold">{warning.title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {warning.description}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
