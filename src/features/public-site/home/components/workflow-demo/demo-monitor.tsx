import type { ReactNode } from "react";

/** The dark screen the mini portal plays on. */
export function DemoMonitor({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="room rounded-2xl p-2 sm:p-3">
      {children}
      <div className="flex min-h-11 items-center justify-between gap-4 px-2 pt-2 text-sm text-muted-foreground sm:pt-3">
        <span>Example case, not patient data. Explanation views are planned, not available yet.</span>
        {footer}
      </div>
    </div>
  );
}
