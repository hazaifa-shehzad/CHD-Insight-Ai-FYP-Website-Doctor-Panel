"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowRight, FiFileText, FiImage, FiLock } from "react-icons/fi";

const portalSteps = [
  { title: "Create case", icon: FiFileText },
  { title: "Add evidence", icon: FiImage },
  { title: "Review securely", icon: FiLock },
] as const;

export function DoctorPortalPreview() {
  const reduce = useReducedMotion();

  return (
    <section className="border-y border-border/70 bg-muted/25 py-20 sm:py-24">
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 18 }}
        whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8"
      >
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Doctor Portal</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A focused workspace for authorized review</h2>
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">Create anonymized cases, submit image and clinical evidence, and review completed analysis records in one controlled workflow.</p>
          <Link href="/login" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">
            Open secure login <FiArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {portalSteps.map(({ title, icon: Icon }) => (
            <article key={title} className="border-t border-border pt-5">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Available to authorized clinical users.</p>
            </article>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
