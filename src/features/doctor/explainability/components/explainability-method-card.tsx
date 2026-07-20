import {
  HiOutlineBeaker,
  HiOutlineChartBar,
  HiOutlinePhoto,
} from "react-icons/hi2";

import type { ExplainabilityMethod } from "../types/explainability.types";

interface ExplainabilityMethodCardProps {
  method: ExplainabilityMethod;
}

const methodIcons = {
  image: HiOutlinePhoto,
  clinical: HiOutlineChartBar,
  multimodal: HiOutlineBeaker,
} satisfies Record<ExplainabilityMethod["evidenceType"], typeof HiOutlinePhoto>;

export function ExplainabilityMethodCard({
  method,
}: ExplainabilityMethodCardProps) {
  const Icon = methodIcons[method.evidenceType];

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
          {method.abbreviation}
        </span>
      </div>
      <h3 className="mt-4 font-semibold text-foreground">{method.name}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {method.description}
      </p>
    </article>
  );
}
