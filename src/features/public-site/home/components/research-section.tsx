"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiCpu, FiDatabase, FiLayers } from "react-icons/fi";

import { HOME_RESEARCH_PRINCIPLES } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";
import type { HomeIconName } from "@/features/home/types/home.types";

const RESEARCH_ICONS: Partial<Record<HomeIconName, IconType>> = {
  brain: FiCpu,
  database: FiDatabase,
  layers: FiLayers,
};

export function ResearchSection() {
  const shouldReduceMotion = useReducedMotion();
  const { research } = homeContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55 }}
          >
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              {research.eyebrow}
            </p>
            <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
              {research.title}
            </h2>
            <p className="mt-4 max-w-xl text-pretty leading-7 text-muted-foreground">
              {research.description}
            </p>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-3">
            {HOME_RESEARCH_PRINCIPLES.map((principle, index) => {
              const Icon = RESEARCH_ICONS[principle.icon] ?? FiLayers;
              return (
                <motion.article
                  key={principle.title}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={
                    shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                  }
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : index * 0.07,
                  }}
                  className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                >
                  <Icon aria-hidden="true" className="size-5 text-primary" />
                  <h3 className="mt-4 font-semibold">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {principle.description}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
