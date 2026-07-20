"use client";

import { motion, useReducedMotion } from "motion/react";
import type { IconType } from "react-icons";
import { FiBarChart2, FiFileText, FiPlusCircle } from "react-icons/fi";

interface QuickActionsProps {
  onCreateCase: () => void;
  onViewCases: () => void;
  onViewReports: () => void;
}

interface QuickActionItem {
  label: string;
  description: string;
  icon: IconType;
  onClick: () => void;
  primary?: boolean;
}

export function QuickActions({
  onCreateCase,
  onViewCases,
  onViewReports,
}: QuickActionsProps) {
  const reduceMotion = useReducedMotion();
  const actions: QuickActionItem[] = [
    {
      label: "Create new case",
      description: "Start a prenatal CHD assessment.",
      icon: FiPlusCircle,
      onClick: onCreateCase,
      primary: true,
    },
    {
      label: "Review cases",
      description: "Open the complete clinical case list.",
      icon: FiFileText,
      onClick: onViewCases,
    },
    {
      label: "View reports",
      description: "Explore clinical activity and outcomes.",
      icon: FiBarChart2,
      onClick: onViewReports,
    },
  ];

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
      aria-labelledby="quick-actions-heading"
    >
      <h2
        id="quick-actions-heading"
        className="text-base font-semibold text-card-foreground"
      >
        Quick actions
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Continue common clinical tasks.
      </p>

      <div className="mt-4 grid gap-3">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.label}
              type="button"
              onClick={action.onClick}
              className={
                action.primary
                  ? "group flex w-full items-center gap-3 rounded-lg bg-primary px-4 py-3 text-left text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:hover:translate-y-0"
                  : "group flex w-full items-center gap-3 rounded-lg border border-border bg-background px-4 py-3 text-left text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              }
            >
              <span
                className={
                  action.primary
                    ? "inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary-foreground/10"
                    : "inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary"
                }
              >
                <Icon aria-hidden="true" className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{action.label}</span>
                <span
                  className={
                    action.primary
                      ? "mt-0.5 block text-xs text-primary-foreground/75"
                      : "mt-0.5 block text-xs text-muted-foreground"
                  }
                >
                  {action.description}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </motion.section>
  );
}
