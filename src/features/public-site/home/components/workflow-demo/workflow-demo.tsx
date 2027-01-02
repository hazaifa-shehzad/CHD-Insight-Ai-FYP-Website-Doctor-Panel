"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FiClock, FiFileText, FiFolder, FiHeart, FiHome } from "react-icons/fi";

import { EASE, u } from "./demo-parts";
import {
  CreateCaseScene,
  InferenceScene,
  InputsScene,
  ReviewScene,
} from "./demo-scenes";
import { DEMO_SCRIPT, type Shot } from "./demo-script";
import styles from "./workflow-demo.module.css";

import { useCalmMotion } from "@/hooks/use-calm-motion";

const SCENES = [CreateCaseScene, InputsScene, InferenceScene, ReviewScene];
const PAGES = ["Create New Case", "Case Uploads", "Analysis", "Result review"];
const NAV = [
  { label: "Dashboard", icon: FiHome },
  { label: "Cases", icon: FiFolder },
  { label: "History", icon: FiClock },
  { label: "Reports", icon: FiFileText },
  { label: "3D Heart", icon: FiHeart },
];

interface WorkflowDemoProps {
  step: number;
  /** Changes when the same step must start again. */
  run: number;
  playing: boolean;
  /** Says in words what the picture shows. */
  label: string;
  onEnd: () => void;
}

/**
 * A small working copy of the clinical portal. It plays one step at a time:
 * the camera moves in on the part in use while the pointer does the work.
 * All values are examples.
 */
export function WorkflowDemo({
  step,
  run,
  playing,
  label,
  onEnd,
}: WorkflowDemoProps) {
  const reduce = useCalmMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const endRef = useRef(onEnd);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [clock, setClock] = useState({ key: "", beat: 0 });

  const key = `${step}-${run}`;
  const { beats } = DEMO_SCRIPT[step];
  const last = beats.length - 1;
  // without motion every step simply shows its finished state
  const beat = reduce ? last : clock.key === key ? clock.beat : 0;

  useEffect(() => {
    endRef.current = onEnd;
  }, [onEnd]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    const sizes = new ResizeObserver(() =>
      setSize({ w: frame.clientWidth, h: frame.clientHeight }),
    );
    sizes.observe(frame);
    return () => sizes.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || reduce) return undefined;
    const script = DEMO_SCRIPT[step];
    const timers = script.beats.map((item, index) =>
      window.setTimeout(() => setClock({ key, beat: index }), item.at * 1000),
    );
    timers.push(
      window.setTimeout(() => endRef.current(), script.length * 1000),
    );
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [key, playing, reduce, step]);

  const now = beats[beat];
  const narrow = size !== null && size.w / size.h < 1.3;
  const camera = frameShot(narrow && now.phone ? now.phone : now.shot, size);
  const Scene = SCENES[step];
  const pointer = now.pointer ?? [1160, 820];

  return (
    <div ref={frameRef} className={styles.frame} role="img" aria-label={label}>
      <motion.div
        aria-hidden="true"
        className={styles.board}
        initial={false}
        animate={camera}
        transition={{ duration: reduce || !size ? 0 : 1.35, ease: EASE }}
      >
        <div className={styles.side}>
          <Image src="/brand/logo-light.webp" alt="" width={720} height={267} />
          {NAV.map(({ label: name, icon: Icon }, index) => (
            <span
              key={name}
              className={styles.navItem}
              data-on={index === 1 ? "" : undefined}
            >
              <Icon style={{ width: u(17), height: u(17) }} />
              {name}
            </span>
          ))}
        </div>
        <div className={styles.top}>
          {PAGES[step]}
          <span className={styles.who}>AK</span>
        </div>
        <AnimatePresence initial={false}>
          <motion.div
            key={key}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: "easeInOut" }}
          >
            <Scene beat={beat} />
          </motion.div>
        </AnimatePresence>
        {reduce ? null : (
          <motion.svg
            viewBox="0 0 24 24"
            className={styles.cursor}
            initial={false}
            // the two axes ease differently, so the pointer travels in an arc
            animate={{ x: u(pointer[0]), y: u(pointer[1]) }}
            transition={{
              x: { duration: 1.05, ease: EASE },
              y: { duration: 1.05, ease: [0.4, 0.12, 0.2, 1] },
            }}
          >
            <path
              d="M4 2.5v17l4.6-4.3 2.9 6.6 3.1-1.4-2.9-6.4h6.3z"
              fill="#04182f"
              stroke="#fff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </motion.svg>
        )}
      </motion.div>
    </div>
  );
}

/** One zoom for everything on the board, kept inside its edges. */
function frameShot(shot: Shot, size: { w: number; h: number } | null) {
  if (!size) return { x: 0, y: 0, scale: 1 };
  const [left, top, width, height] = shot;
  const pixel = size.w / 1200;
  const scale = Math.min(size.w / (width * pixel), size.h / (height * pixel));
  const inside = (wanted: number, view: number, board: number) =>
    board <= view ? (view - board) / 2 : Math.min(0, Math.max(view - board, wanted));
  return {
    x: inside(
      size.w / 2 - (left + width / 2) * pixel * scale,
      size.w,
      size.w * scale,
    ),
    y: inside(
      size.h / 2 - (top + height / 2) * pixel * scale,
      size.h,
      760 * pixel * scale,
    ),
    scale,
  };
}
