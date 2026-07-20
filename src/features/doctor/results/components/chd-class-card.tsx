import { FiLayers } from "react-icons/fi";
import type { ChdClassResult } from "@/features/results/types/result.types";

interface ChdClassCardProps {
  chdClass: ChdClassResult;
}

export function ChdClassCard({ chdClass }: ChdClassCardProps) {
  return (
    <section
      className="rounded-xl border border-border bg-card p-5 shadow-sm sm:p-6"
      aria-labelledby="chd-class-title"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FiLayers className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
            Model-configured CHD class
          </p>
          <h2 id="chd-class-title" className="mt-1 text-xl font-semibold text-foreground">
            {chdClass.name}
          </h2>
          {chdClass.description ? (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {chdClass.description}
            </p>
          ) : null}
          <p className="mt-3 text-xs font-medium text-muted-foreground">
            Class code: {chdClass.code}
          </p>
        </div>
      </div>
    </section>
  );
}
