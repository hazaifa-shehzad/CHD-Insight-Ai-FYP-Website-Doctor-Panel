"use client";

import { MotionConfig, motion } from "motion/react";
import type { IconType } from "react-icons";
import {
  FiActivity,
  FiDatabase,
  FiHeart,
  FiImage,
  FiShield,
  FiUsers,
} from "react-icons/fi";

import { RESEARCH_PAGE_CONTENT } from "@/features/research/constants/research.constants";
import { researchHeroStats } from "@/features/research/content";
import type { ResearchIconKey } from "@/features/research/types/research.types";

const heroIcons: Record<ResearchIconKey, IconType> = {
  dataset: FiDatabase,
  patient: FiUsers,
  image: FiImage,
  condition: FiHeart,
  objective: FiActivity,
  contribution: FiActivity,
  metric: FiActivity,
  limitation: FiShield,
  future: FiActivity,
};

export function ResearchHero() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }}
        className="relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,hsl(var(--primary)/0.12),transparent_38%)]"
        />

        <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 lg:py-24">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex items-center gap-2 border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-semibold text-primary">
            <FiActivity aria-hidden="true" />
            {RESEARCH_PAGE_CONTENT.eyebrow}
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {RESEARCH_PAGE_CONTENT.title}
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-8 text-muted-foreground sm:text-lg">
            {RESEARCH_PAGE_CONTENT.description}
          </p>

          <nav aria-label="Research page sections" className="mt-8 flex flex-wrap gap-3">
            <a
              href="#research-objectives"
              className="inline-flex min-h-11 items-center justify-center gap-2 bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Explore objectives
              <FiActivity aria-hidden="true" />
            </a>
            <a
              href="#evaluation-metrics"
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Review evaluation
            </a>
          </nav>
        </div>

        <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
          {researchHeroStats.map((stat) => {
            const Icon = heroIcons[stat.icon];

            return (
              <article
                key={stat.label}
                className="group border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none"
              >
                <div className="flex items-start gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center bg-primary/10 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div>
                    <p className="text-2xl font-semibold tracking-tight text-foreground">{stat.value}</p>
                    <h2 className="mt-1 text-sm font-semibold text-foreground">{stat.label}</h2>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{stat.detail}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="lg:col-span-2">
          <div className="flex items-start gap-3 border-l-4 border-primary bg-muted/50 px-4 py-3 text-sm leading-6 text-muted-foreground">
            <FiShield aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
            <p>{RESEARCH_PAGE_CONTENT.notice}</p>
          </div>
        </div>
        </div>
      </motion.header>
    </MotionConfig>
  );
}
