"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiCode, FiCpu, FiDatabase, FiLayers } from "react-icons/fi";

import { ABOUT_TECHNOLOGIES } from "@/features/about/constants/about.constants";
import { aboutContent } from "@/features/about/content";
import type { AboutIconName } from "@/features/about/types/about.types";

const TECHNOLOGY_ICONS: Partial<Record<AboutIconName, IconType>> = {
  brain: FiCpu,
  code: FiCode,
  database: FiDatabase,
  layers: FiLayers,
};

export function TechnologyOverview() {
  const shouldReduceMotion = useReducedMotion();
  const { technology } = aboutContent;

  return (
    <section className="border-y border-border/70 bg-muted/25 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {technology.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {technology.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {technology.description}
          </p>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {ABOUT_TECHNOLOGIES.map((item, index) => {
            const Icon = TECHNOLOGY_ICONS[item.icon] ?? FiLayers;
            return (
              <motion.article
                key={item.layer}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : index * 0.07,
                }}
                className="rounded-2xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {item.layer}
                </p>
                <h3 className="mt-2 font-semibold">{item.technology}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {item.purpose}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
