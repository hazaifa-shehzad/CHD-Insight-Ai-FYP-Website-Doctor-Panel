"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiCheckCircle, FiShield } from "react-icons/fi";

import { homeContent } from "@/features/home/content";

export function HeroContent() {
  const shouldReduceMotion = useReducedMotion();
  const { hero } = homeContent;

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 max-w-3xl"
    >
      <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/[0.08] px-3.5 py-2 text-sm font-semibold text-primary">
        <FiShield aria-hidden="true" className="size-4" />
        <span>{hero.eyebrow}</span>
      </div>

      <h1 className="max-w-4xl text-balance text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl xl:text-7xl">
        {hero.title}
      </h1>

      <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
        {hero.description}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {hero.primaryAction}
          <FiArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <Link
          href="/how-it-works"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-background/70 px-5 py-3 text-sm font-semibold text-foreground transition duration-200 hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {hero.secondaryAction}
        </Link>
      </div>

      <div className="mt-7 flex max-w-xl items-start gap-3 text-sm leading-6 text-muted-foreground">
        <FiCheckCircle
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        <span>{hero.assurance}</span>
      </div>
    </motion.div>
  );
}
