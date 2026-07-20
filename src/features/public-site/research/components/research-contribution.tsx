import { FiGitBranch, FiLayers, FiShield } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { researchContributions } from "@/features/research/content";

const contributionIcons = [FiLayers, FiGitBranch, FiShield] as const;

export function ResearchContribution() {
  return (
    <section id={RESEARCH_SECTION_IDS.contribution} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Research contribution</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Practical value beyond a single model score
            </h2>
            <p className="mt-5 leading-8 text-muted-foreground">
              The contribution is the complete, reviewable research process: how data is governed, how experiments are compared, and how limitations are communicated to clinical stakeholders.
            </p>
          </div>

          <div className="space-y-4">
            {researchContributions.map((contribution, index) => {
              const Icon = contributionIcons[index] ?? FiLayers;

              return (
                <article key={contribution.title} className="border border-border bg-card p-6 shadow-sm sm:p-7">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    <span className="flex size-11 shrink-0 items-center justify-center bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground">{contribution.title}</h3>
                      <p className="mt-2 leading-7 text-muted-foreground">{contribution.description}</p>
                      <p className="mt-4 border-l-2 border-primary pl-3 text-sm font-medium text-foreground">
                        {contribution.evidence}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
