import type { IconType } from "react-icons";
import { FiBarChart2, FiDatabase, FiHeart, FiUsers } from "react-icons/fi";

import { RESEARCH_SECTION_IDS } from "@/features/research/constants/research.constants";
import { datasetStatistics } from "@/features/research/content";
import type { ResearchIconKey } from "@/features/research/types/research.types";

const statisticIcons: Partial<Record<ResearchIconKey, IconType>> = {
  dataset: FiDatabase,
  condition: FiHeart,
  patient: FiUsers,
  metric: FiBarChart2,
};

export function DatasetOverview() {
  return (
    <section id={RESEARCH_SECTION_IDS.overview} className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Dataset overview</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Patient-linked evidence, audited before modelling
            </h2>
            <p className="mt-5 text-base leading-8 text-muted-foreground">
              The research dataset combines prenatal ultrasound images with structured clinical variables. Records are matched by patient, checked for duplicates, and separated at patient level before any training or evaluation takes place.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {datasetStatistics.map((statistic) => {
              const Icon = statisticIcons[statistic.icon] ?? FiDatabase;

              return (
                <article key={statistic.label} className="border border-border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex size-10 items-center justify-center bg-primary/10 text-primary">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="text-2xl font-semibold tracking-tight text-foreground">{statistic.value}</span>
                  </div>
                  <h3 className="mt-5 font-semibold text-foreground">{statistic.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{statistic.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
