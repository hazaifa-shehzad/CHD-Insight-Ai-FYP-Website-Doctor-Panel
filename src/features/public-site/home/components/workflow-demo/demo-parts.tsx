"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import styles from "./workflow-demo.module.css";

import { useCalmMotion } from "@/hooks/use-calm-motion";

/** Slow in, slow out. Used for everything that travels. */
export const EASE = [0.62, 0.02, 0.22, 1] as const;

/** A length on the 1200 x 760 board. */
export const u = (value: number) => `calc(var(--u) * ${value})`;

export const box = (
  left: number,
  top: number,
  width: number,
  height?: number,
): CSSProperties => ({
  left: u(left),
  top: u(top),
  width: u(width),
  height: height === undefined ? undefined : u(height),
});

/** Writes a value into a field, one character at a time. */
export function Typed({ text, on }: { text: string; on: boolean }) {
  const reduce = useCalmMotion();
  const [shown, setShown] = useState(0);
  const done = reduce || shown >= text.length;

  useEffect(() => {
    if (!on || reduce) return undefined;
    const timer = window.setInterval(() => {
      setShown((count) => {
        if (count >= text.length) window.clearInterval(timer);
        return Math.min(text.length, count + 1);
      });
    }, 85);
    return () => window.clearInterval(timer);
  }, [on, reduce, text]);

  if (!on) return null;
  return (
    <>
      <span>{done ? text : text.slice(0, shown)}</span>
      {done ? null : <span className={styles.caret} />}
    </>
  );
}

/** A labelled field that is filled in when `on` becomes true. */
export function Field({
  label,
  value,
  unit,
  on,
  focus = false,
  style,
}: {
  label: string;
  value: string;
  unit?: string;
  on: boolean;
  focus?: boolean;
  style: CSSProperties;
}) {
  return (
    <div className="absolute" style={style}>
      <span className={styles.label}>{label}</span>
      <div className={styles.input} data-focus={focus ? "" : undefined}>
        <Typed text={value} on={on} />
        {unit && on ? <span className={styles.unit}>{unit}</span> : null}
      </div>
    </div>
  );
}

/** Rises into place when shown. */
export function Pop({
  show,
  children,
  className,
  style,
  delay = 0,
}: {
  show: boolean;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  delay?: number;
}) {
  return (
    <AnimatePresence initial={false}>
      {show ? (
        <motion.div
          className={className}
          style={style}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export function Tick() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width: "1.15em", height: "1.15em", flex: "none" }}
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}
