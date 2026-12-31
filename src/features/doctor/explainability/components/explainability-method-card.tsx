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
    <article className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon aria-hidden="true" className="size-5 text-primary" />
        {method.abbreviation}
      </div>
      <h3 className="mt-3 font-semibold text-foreground">{method.name}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {method.description}
      </p>
    </article>
  );
}
