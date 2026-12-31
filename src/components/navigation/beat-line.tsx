"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect } from "react";

/** One heartbeat, drawn from its centre. The same line runs through the logo. */
const beatAt = (x: number) =>
  `M-10 16H${x - 27}l5 -3l5 3h5l4 5l8 -20l8 27l6 -12h5l5 -4l6 4H6000`;

/**
 * The bottom edge of the header. The beat travels to the menu item in use and
 * the line lights up as the page is read.
 */
export function BeatLine({ x }: { x: number | null }) {
  const reduce = useReducedMotion();
  const spring = useSpring(-80, { stiffness: 70, damping: 17, mass: 0.9 });
  const { scrollYProgress } = useScroll();
  const d = useTransform(spring, beatAt);
  const clipPath = useTransform(
    scrollYProgress,
    (read) => `inset(-10px ${(100 - read * 100).toFixed(2)}% -10px 0px)`,
  );

  useEffect(() => {
    if (x === null) return;
    if (reduce) spring.jump(x);
    else spring.set(x);
  }, [reduce, spring, x]);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[-15px] h-8 w-full overflow-visible"
      fill="none"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <motion.path d={d} stroke="#1e8ba4" />
      <motion.g style={{ clipPath }}>
        <motion.path d={d} stroke="#a9eaf4" />
      </motion.g>
    </svg>
  );
}
