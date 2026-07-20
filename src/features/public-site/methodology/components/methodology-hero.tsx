"use client";

import { MotionConfig, motion } from "motion/react";
import { FiCheckCircle, FiGitBranch, FiLayers, FiShield } from "react-icons/fi";

import { METHODOLOGY_PAGE_CONTENT } from "@/features/methodology/constants/methodology.constants";

const principles = [
  { icon: FiGitBranch, label: "Patient-level separation" },
  { icon: FiLayers, label: "Unimodal baselines first" },
  { icon: FiCheckCircle, label: "Reproducible evaluation" },
  { icon: FiShield, label: "Clinical safety framing" },
] as const;

export function MethodologyHero() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] as const }}
        className="relative overflow-hidden border-b border-border bg-background">
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border)/0.45)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border)/0.45)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_88%)]" />
      <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{METHODOLOGY_PAGE_CONTENT.eyebrow}</p>
            <span className="border border-border bg-card px-2.5 py-1 text-xs font-semibold text-muted-foreground">
              {METHODOLOGY_PAGE_CONTENT.versionLabel}
            </span>
          </div>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {METHODOLOGY_PAGE_CONTENT.title}
          </h1>
          <p className="mt-6 max-w-3xl text-pretty text-base leading-8 text-muted-foreground sm:text-lg">
            {METHODOLOGY_PAGE_CONTENT.description}
          </p>
        </div>

        <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {principles.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3 bg-card p-4 text-sm font-medium text-foreground">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-primary" />
              {label}
            </div>
          ))}
        </div>
        </div>
      </motion.header>
    </MotionConfig>
  );
}
