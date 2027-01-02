import type { ReactNode } from "react";

interface CasePageHeaderProps {
  title: string;
  description: ReactNode;
  caseReference?: string;
}

/** The title row at the top of each case step. */
export function CasePageHeader({
  title,
  description,
  caseReference,
}: CasePageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-1">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">
          {description}
        </p>
      </div>
      {caseReference ? (
        <p className="text-[0.9375rem] leading-7 text-muted-foreground">
          Case reference{" "}
          <strong className="font-semibold text-foreground">
            {caseReference}
          </strong>
        </p>
      ) : null}
    </header>
  );
}
