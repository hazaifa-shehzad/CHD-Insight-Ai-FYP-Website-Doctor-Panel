"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { useCalmMotion } from "@/hooks/use-calm-motion";

interface RevealProps {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly className?: string;
}

/** A short rise as something first comes on screen. Runs once. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduce = useCalmMotion();

  return (
    <motion.div
      className={className}
      data-reveal=""
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{
        duration: reduce ? 0 : 0.7,
        delay: reduce ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
