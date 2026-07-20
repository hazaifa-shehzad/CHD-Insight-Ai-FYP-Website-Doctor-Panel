"use client";

import CountUp from "react-countup";
import { motion, useReducedMotion } from "motion/react";

import { HOME_TRUST_METRICS } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";

export function TrustSection() {
  const shouldReduceMotion = useReducedMotion();
  const { trust } = homeContent;

  return (
    <section className="border-b border-border/70 bg-muted/30 py-16 sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-end lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {trust.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {trust.title}
          </h2>
          <p className="mt-4 max-w-2xl text-pretty leading-7 text-muted-foreground">
            {trust.description}
          </p>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-3">
          {HOME_TRUST_METRICS.map((metric, index) => (
            <motion.article
              key={metric.label}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.4 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : index * 0.08,
              }}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <p className="text-3xl font-semibold tracking-tight text-primary">
                {shouldReduceMotion ? (
                  `${metric.value}${metric.suffix ?? ""}`
                ) : (
                  <CountUp
                    end={metric.value}
                    duration={1.4}
                    suffix={metric.suffix}
                    enableScrollSpy
                    scrollSpyOnce
                  />
                )}
              </p>
              <h3 className="mt-2 text-sm font-semibold text-foreground">
                {metric.label}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {metric.detail}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
