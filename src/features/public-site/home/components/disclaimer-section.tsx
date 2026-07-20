import { FiAlertTriangle } from "react-icons/fi";

import { homeContent } from "@/features/home/content";

export function DisclaimerSection() {
  const { disclaimer } = homeContent;

  return (
    <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-start gap-4 rounded-2xl border border-amber-500/25 bg-amber-500/[0.08] p-5 text-foreground sm:p-6">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/[0.12] text-amber-700 dark:text-amber-300">
          <FiAlertTriangle aria-hidden="true" className="size-5" />
        </div>
        <div>
          <h2 className="font-semibold">{disclaimer.title}</h2>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted-foreground">
            {disclaimer.description}
          </p>
        </div>
      </div>
    </section>
  );
}
