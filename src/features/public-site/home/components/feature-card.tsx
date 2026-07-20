"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiEye, FiLayers, FiShield, FiFileText } from "react-icons/fi";

import type {
  FeatureItem,
  HomeIconName,
} from "@/features/home/types/home.types";

const FEATURE_ICONS: Partial<Record<HomeIconName, IconType>> = {
  eye: FiEye,
  layers: FiLayers,
  report: FiFileText,
  shield: FiShield,
};

interface FeatureCardProps {
  readonly feature: FeatureItem;
  readonly index: number;
}

export function FeatureCard({ feature, index }: FeatureCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const Icon = FEATURE_ICONS[feature.icon] ?? FiLayers;

  return (
    <motion.article
      initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.5,
        delay: shouldReduceMotion ? 0 : index * 0.07,
      }}
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
      className="group rounded-2xl border border-border bg-card p-6 shadow-sm transition-shadow duration-200 hover:shadow-md"
    >
      <div className="flex size-11 items-center justify-center rounded-xl border border-primary/[0.15] bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
        <Icon aria-hidden="true" className="size-5" />
      </div>
      <h3 className="mt-5 text-lg font-semibold tracking-tight">
        {feature.title}
      </h3>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {feature.description}
      </p>
    </motion.article>
  );
}
