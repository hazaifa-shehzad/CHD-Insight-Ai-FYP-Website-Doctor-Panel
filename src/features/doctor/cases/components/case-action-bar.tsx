import type { ReactNode } from "react";

interface CaseActionBarProps {
  /** One sentence: what is still needed, or what happens next. */
  hint: ReactNode;
  back?: ReactNode;
  children: ReactNode;
}

/** The bar that stays at the bottom of a case step: back, a hint, and next. */
export function CaseActionBar({ hint, back, children }: CaseActionBarProps) {
  return (
    <div className="sticky bottom-3 z-20 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-lg md:flex-row md:items-center">
      {back ? <div className="hidden shrink-0 md:block">{back}</div> : null}
      <p
        aria-live="polite"
        className="px-2 text-sm leading-6 text-muted-foreground md:flex-1"
      >
        {hint}
      </p>
      <div className="flex shrink-0 flex-wrap gap-2 *:flex-auto *:whitespace-nowrap *:px-4 sm:justify-end sm:*:flex-none">
        {children}
      </div>
    </div>
  );
}
