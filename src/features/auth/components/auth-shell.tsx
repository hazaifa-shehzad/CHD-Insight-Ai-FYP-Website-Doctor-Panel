"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  HiOutlineChartBarSquare,
  HiOutlineHeart,
  HiOutlineLockClosed,
  HiOutlineShieldCheck,
} from "react-icons/hi2";

interface AuthShellProps {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

const clinicalHighlights = [
  {
    icon: HiOutlineShieldCheck,
    title: "Secure clinical access",
    description:
      "Protected authentication designed for sensitive healthcare workflows.",
  },
  {
    icon: HiOutlineChartBarSquare,
    title: "Decision-ready insights",
    description:
      "Access structured findings and clinical intelligence in one workspace.",
  },
  {
    icon: HiOutlineLockClosed,
    title: "Privacy by design",
    description:
      "Session controls and secure account recovery support responsible use.",
  },
] as const;

export function AuthShell({
  eyebrow = "Clinical Intelligence Platform",
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  const reduceMotion = useReducedMotion();
  const initialState = reduceMotion ? false : { opacity: 0, y: 16 };

  return (
    <main className="min-h-svh bg-background text-foreground">
      <div className="grid min-h-svh lg:grid-cols-[minmax(0,1.05fr)_minmax(420px,0.95fr)]">
        <section className="relative hidden overflow-hidden border-r border-border bg-muted/30 p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="absolute inset-x-0 top-0 h-px bg-primary/40" />

          <motion.div
            initial={initialState}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative z-10"
          >
            <div className="inline-flex items-center gap-3">
              <span className="inline-flex size-11 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                <HiOutlineHeart className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-base font-semibold tracking-tight">
                  CHD Insight AI
                </p>
                <p className="text-xs text-muted-foreground">
                  Prenatal cardiac decision support
                </p>
              </div>
            </div>

            <div className="mt-20 max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                Premium Clinical Intelligence
              </p>
              <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                Clearer evidence for more confident congenital heart care.
              </h2>
              <p className="mt-5 max-w-lg text-base leading-7 text-muted-foreground">
                A focused clinical workspace for reviewing multimodal findings,
                understanding model-supported evidence, and supporting timely
                decisions.
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={initialState}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.08 }}
            className="relative z-10 mt-14 grid gap-4"
          >
            {clinicalHighlights.map((highlight) => {
              const Icon = highlight.icon;

              return (
                <div
                  key={highlight.title}
                  className="flex gap-4 border-t border-border py-4 first:border-t-0"
                >
                  <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center bg-background text-primary shadow-sm ring-1 ring-border">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{highlight.title}</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {highlight.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </section>

        <section className="flex min-w-0 items-center justify-center px-4 py-8 sm:px-8 lg:px-12">
          <motion.div
            initial={initialState}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full max-w-md"
          >
            <div className="mb-10 flex items-center gap-3 lg:hidden">
              <span className="inline-flex size-10 items-center justify-center border border-primary/20 bg-primary/10 text-primary">
                <HiOutlineHeart className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-semibold tracking-tight">CHD Insight AI</p>
                <p className="text-xs text-muted-foreground">
                  Clinical intelligence platform
                </p>
              </div>
            </div>

            <header>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                {eyebrow}
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                {description}
              </p>
            </header>

            <div className="mt-8">{children}</div>

            {footer ? (
              <footer className="mt-8 border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
                {footer}
              </footer>
            ) : null}
          </motion.div>
        </section>
      </div>
    </main>
  );
}
