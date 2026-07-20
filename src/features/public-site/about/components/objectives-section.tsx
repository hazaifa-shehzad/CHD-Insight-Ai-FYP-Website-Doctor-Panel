"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiCode, FiEye, FiLayers, FiShield } from "react-icons/fi";

import { ABOUT_OBJECTIVES } from "@/features/about/constants/about.constants";
import { aboutContent } from "@/features/about/content";
import type { AboutIconName } from "@/features/about/types/about.types";

const OBJECTIVE_ICONS: Partial<Record<AboutIconName, IconType>> = {
  code: FiCode,
  eye: FiEye,
  layers: FiLayers,
  shield: FiShield,
};

export function ObjectivesSection() {
  const shouldReduceMotion = useReducedMotion();
  const { objectives } = aboutContent;

  return (
    <section className="border-y border-border/70 bg-muted/25 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {objectives.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {objectives.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {objectives.description}
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {ABOUT_OBJECTIVES.map((objective, index) => {
            const Icon = OBJECTIVE_ICONS[objective.icon] ?? FiLayers;
            return (
              <motion.article
                key={objective.title}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={
                  shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
                }
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : index * 0.06,
                }}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <Icon aria-hidden="true" className="size-5 text-primary" />
                <h3 className="mt-4 text-lg font-semibold">
                  {objective.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {objective.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
