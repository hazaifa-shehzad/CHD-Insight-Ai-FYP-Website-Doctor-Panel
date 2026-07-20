import type { IconType } from "react-icons";
import {
  FiCheckSquare,
  FiDatabase,
  FiGitBranch,
  FiLayers,
  FiSettings,
  FiTrendingUp,
} from "react-icons/fi";

import { METHODOLOGY_SECTION_IDS } from "@/features/methodology/constants/methodology.constants";
import { pipelineStages } from "@/features/methodology/content";
import type { MethodologyIconKey } from "@/features/methodology/types/methodology.types";

const pipelineIcons: Record<MethodologyIconKey, IconType> = {
  acquire: FiDatabase,
  audit: FiCheckSquare,
  prepare: FiSettings,
  split: FiGitBranch,
  train: FiLayers,
  evaluate: FiTrendingUp,
  image: FiLayers,
  clinical: FiDatabase,
  fusion: FiGitBranch,
  explain: FiCheckSquare,
};

export function DataPipeline() {
  return (
    <section id={METHODOLOGY_SECTION_IDS.pipeline} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Data pipeline</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Six controlled stages from source data to evidence
          </h2>
          <p className="mt-5 leading-8 text-muted-foreground">
            Each stage produces reviewable outputs and must pass its checks before the next stage begins.
          </p>
        </div>

        <ol className="relative mt-12 grid gap-5 lg:grid-cols-2">
          {pipelineStages.map((stage) => {
            const Icon = pipelineIcons[stage.icon];

            return (
              <li key={stage.step} className="border border-border bg-card p-6 shadow-sm">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Stage {stage.step}</p>
                    <h3 className="mt-1 text-xl font-semibold text-foreground">{stage.title}</h3>
                    <p className="mt-3 leading-7 text-muted-foreground">{stage.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2" aria-label={`${stage.title} outputs`}>
                      {stage.outputs.map((output) => (
                        <span key={output} className="border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground">
                          {output}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
