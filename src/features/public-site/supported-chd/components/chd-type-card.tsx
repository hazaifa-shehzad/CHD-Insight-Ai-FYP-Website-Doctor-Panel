"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import {
  FiActivity,
  FiArrowRight,
  FiGitMerge,
  FiHeart,
  FiLayers,
} from "react-icons/fi";

import type {
  CHDIconName,
  CHDType,
} from "@/features/supported-chd/types/chd-type.types";

const CHD_ICONS: Record<CHDIconName, IconType> = {
  artery: FiGitMerge,
  chambers: FiLayers,
  flow: FiActivity,
  heart: FiHeart,
  septum: FiLayers,
};

interface ChdTypeCardProps {
  readonly chdType: CHDType;
  readonly isSelected: boolean;
  readonly index: number;
  readonly onSelect: (slug: CHDType["slug"]) => void;
}

export function ChdTypeCard({
  chdType,
  isSelected,
  index,
  onSelect,
}: ChdTypeCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = CHD_ICONS[chdType.icon];

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.45,
        delay: shouldReduceMotion ? 0 : index * 0.05,
      }}
      className={`rounded-2xl border bg-card p-5 shadow-sm transition duration-200 ${
        isSelected
          ? "border-primary/[0.45] ring-1 ring-primary/20"
          : "border-border hover:border-primary/25"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
          {chdType.abbreviation}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">
        {chdType.name}
      </h3>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {chdType.summary}
      </p>
      <button
        type="button"
        aria-pressed={isSelected}
        aria-controls="chd-type-details"
        onClick={() => onSelect(chdType.slug)}
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
      >
        {isSelected ? "Selected" : "Review details"}
        <FiArrowRight aria-hidden="true" className="size-4" />
      </button>
    </motion.article>
  );
}
