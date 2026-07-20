"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiActivity, FiDatabase, FiGitMerge, FiImage } from "react-icons/fi";

import { homeContent } from "@/features/home/content";

export function MultimodalSection() {
  const shouldReduceMotion = useReducedMotion();
  const { multimodal } = homeContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {multimodal.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {multimodal.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {multimodal.description}
          </p>
        </motion.div>

        <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, x: -22 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiImage aria-hidden="true" className="size-5" />
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                ViT
              </span>
            </div>
            <h3 className="mt-6 text-xl font-semibold">
              {multimodal.imageTitle}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {multimodal.imageDescription}
            </p>
            <div className="mt-6 grid grid-cols-4 gap-2" aria-hidden="true">
              {[38, 72, 54, 86].map((height, index) => (
                <motion.span
                  key={height}
                  initial={
                    shouldReduceMotion
                      ? { height: `${height}%` }
                      : { height: "22%" }
                  }
                  whileInView={{ height: `${height}%` }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.5,
                    delay: shouldReduceMotion ? 0 : index * 0.08,
                  }}
                  className="min-h-12 self-end rounded-md bg-primary/[0.15]"
                />
              ))}
            </div>
          </motion.article>

          <div className="flex items-center justify-center py-2 lg:py-0">
            <div className="flex size-14 items-center justify-center rounded-full border border-primary/20 bg-primary text-primary-foreground shadow-sm">
              <FiGitMerge aria-hidden="true" className="size-5" />
            </div>
          </div>

          <motion.article
            initial={shouldReduceMotion ? false : { opacity: 0, x: 22 }}
            whileInView={shouldReduceMotion ? undefined : { opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <FiDatabase aria-hidden="true" className="size-5" />
              </div>
              <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                FT-Transformer
              </span>
            </div>
            <h3 className="mt-6 text-xl font-semibold">
              {multimodal.clinicalTitle}
            </h3>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {multimodal.clinicalDescription}
            </p>
            <div className="mt-6 space-y-3" aria-hidden="true">
              {[78, 62, 88].map((width, index) => (
                <div
                  key={width}
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <motion.div
                    initial={{ width: shouldReduceMotion ? `${width}%` : 0 }}
                    whileInView={{ width: `${width}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.65,
                      delay: shouldReduceMotion ? 0 : index * 0.08,
                    }}
                    className="h-full rounded-full bg-primary/[0.55]"
                  />
                </div>
              ))}
            </div>
          </motion.article>
        </div>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : 0.12 }}
          className="mx-auto mt-5 flex max-w-3xl items-start gap-4 rounded-2xl border border-primary/20 bg-primary/[0.08] p-5"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/[0.12] text-primary">
            <FiActivity aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold">{multimodal.fusionTitle}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {multimodal.fusionDescription}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
