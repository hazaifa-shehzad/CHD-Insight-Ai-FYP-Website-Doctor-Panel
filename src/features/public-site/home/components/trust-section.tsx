"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiLock, FiShield, FiUserCheck } from "react-icons/fi";

import { HOME_TRUST_METRICS } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

const icons = [FiShield, FiUserCheck, FiLock] as const;

export function TrustSection() {
  const reduce = useReducedMotion();
  const { trust } = homeContent;

  return (
    <section className="border-b border-border/70 bg-muted/30 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">{trust.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{trust.title}</h2>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {HOME_TRUST_METRICS.map((item, index) => {
            const Icon = icons[index] ?? FiShield;
            return (
              <motion.article
                key={item.label}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="border-l-2 border-primary/30 py-2 pl-4"
              >
                <Icon className="size-5 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{item.label}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{item.detail}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
