"use client";

import { motion, useReducedMotion } from "motion/react";

import { FeatureCard } from "@/features/home/components/feature-card";
import { HOME_FEATURES } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

export function FeaturesSection() {
  const shouldReduceMotion = useReducedMotion();
  const { features } = homeContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {features.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {features.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {features.description}
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOME_FEATURES.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
