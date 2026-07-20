"use client";

import { motion, useReducedMotion } from "motion/react";
import { FiUsers } from "react-icons/fi";

import { ABOUT_TEAM } from "@/features/about/constants/about.constants";
import { aboutContent } from "@/features/about/content";

export function TeamSection() {
  const shouldReduceMotion = useReducedMotion();
  const { team } = aboutContent;

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55 }}
          className="max-w-3xl"
        >
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {team.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {team.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {team.description}
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {ABOUT_TEAM.map((member, index) => (
            <motion.article
              key={member.name}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={
                shouldReduceMotion ? undefined : { opacity: 1, y: 0 }
              }
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.45,
                delay: shouldReduceMotion ? 0 : index * 0.07,
              }}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                  {member.initials}
                </div>
                <div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="mt-1 text-sm font-medium text-primary">
                    {member.role}
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                {member.responsibility}
              </p>
            </motion.article>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-border bg-muted/[0.35] p-4 text-sm text-muted-foreground">
          <FiUsers
            aria-hidden="true"
            className="size-4 shrink-0 text-primary"
          />
          <span>
            Project coordination keeps the research, model, and software
            decisions aligned with one shared SRS baseline.
          </span>
        </div>
      </div>
    </section>
  );
}
