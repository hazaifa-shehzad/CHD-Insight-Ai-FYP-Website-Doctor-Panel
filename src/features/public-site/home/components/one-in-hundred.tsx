"use client";

import { motion } from "motion/react";

import { useCalmMotion } from "@/hooks/use-calm-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/*
 * The hearts sit on the depth lines of an ultrasound fan. Every line holds one
 * more than the line above it: 9 + 10 + ... + 16 = 100.
 */
const GAP = 44;
const ROWS = [9, 10, 11, 12, 13, 14, 15, 16];
const APEX_X = 350;
const LIFT = 312;
const HALF_ANGLE = 30.6;
const NEAR = 356;
const FAR = 738;
const HEART = { width: 27, height: 39.5 };

const radiusOf = (count: number) => (count * GAP) / 1.012;
const at = (degrees: number, radius: number) => {
  const turn = (degrees * Math.PI) / 180;
  // rounded, so the server and the browser write the same number
  return {
    x: Number((APEX_X + Math.sin(turn) * radius).toFixed(1)),
    y: Number((Math.cos(turn) * radius - LIFT).toFixed(1)),
  };
};
const point = (degrees: number, radius: number) => {
  const { x, y } = at(degrees, radius);
  return `${x} ${y}`;
};

const HEARTS = ROWS.flatMap((count) => {
  const radius = radiusOf(count);
  const step = ((GAP / radius) * 180) / Math.PI;
  return Array.from({ length: count }, (_, i) => ({
    key: `${count}-${i}`,
    ...at((i - (count - 1) / 2) * step, radius),
  }));
});

const FAN = `M${point(-HALF_ANGLE, NEAR)}A${NEAR} ${NEAR} 0 0 0 ${point(HALF_ANGLE, NEAR)}L${point(HALF_ANGLE, FAR)}A${FAR} ${FAR} 0 0 1 ${point(-HALF_ANGLE, FAR)}Z`;

interface Layout {
  readonly viewBox: string;
  /** The coloured heart, as "hearts on its line - place on that line". */
  readonly lit: string;
  readonly lens: { x: number; y: number; r: number };
}

/** Beside the fan when there is room, below it on a phone. */
const WIDE: Layout = {
  viewBox: "-34 -16 994 452",
  lit: "12-11",
  lens: { x: 814, y: 136, r: 140 },
};
const TALL: Layout = {
  viewBox: "-34 -16 768 868",
  lit: "16-9",
  lens: { x: 350, y: 640, r: 200 },
};

/** The two lines that touch both circles, like the edges of a light beam. */
function beam(from: { x: number; y: number; r: number }, to: Layout["lens"]) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const lean = Math.acos((from.r - to.r) / distance);
  const edge = (c: { x: number; y: number; r: number }, side: number) =>
    `${(c.x + Math.cos(angle + side * lean) * c.r).toFixed(1)} ${(c.y + Math.sin(angle + side * lean) * c.r).toFixed(1)}`;
  return `M${edge(from, -1)}L${edge(to, -1)}L${edge(to, 1)}L${edge(from, 1)}Z`;
}

/** A hundred hearts, one in colour, and a closer look inside that one. */
export function OneInHundred() {
  return (
    <>
      <Picture layout={TALL} className="md:hidden" name="tall" />
      <Picture layout={WIDE} className="hidden md:block" name="wide" />
    </>
  );
}

function Picture({
  layout,
  className,
  name,
}: {
  layout: Layout;
  className: string;
  name: string;
}) {
  const reduce = useCalmMotion();
  const { lens } = layout;
  const lit = HEARTS.find((heart) => heart.key === layout.lit) ?? HEARTS[0];
  const ring = { x: lit.x, y: lit.y, r: 29 };
  // the opened heart is 1600 x 800, and its hole is at 785, 415
  const zoom = lens.r / 372;

  return (
    <svg
      aria-hidden="true"
      viewBox={layout.viewBox}
      className={`h-auto w-full ${className}`}
    >
      <defs>
        <radialGradient
          id={`hundred-${name}-fan`}
          cx={APEX_X}
          cy={-LIFT}
          r={FAR}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.48" stopColor="#0b4a63" />
          <stop offset="1" stopColor="#04182f" />
        </radialGradient>
        <radialGradient id={`hundred-${name}-lens`}>
          <stop offset="0" stopColor="#0b4a63" />
          <stop offset="1" stopColor="#04182f" />
        </radialGradient>
        <clipPath id={`hundred-${name}-clip`}>
          <circle cx={lens.x} cy={lens.y} r={lens.r} />
        </clipPath>
      </defs>

      <path
        d={FAN}
        fill={`url(#hundred-${name}-fan)`}
        stroke="#04182f"
        strokeWidth="10"
        strokeLinejoin="round"
      />

      {HEARTS.filter((heart) => heart !== lit).map((heart) => (
        <image
          key={heart.key}
          href="/heart/still/small-quiet.webp"
          x={heart.x - HEART.width / 2}
          y={heart.y - HEART.height / 2}
          {...HEART}
          opacity="0.7"
        />
      ))}

      <motion.g
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.6, delay: 0.5 }}
      >
        <path d={beam(ring, lens)} fill="#58cfe0" opacity="0.28" />
        <circle
          cx={ring.x}
          cy={ring.y}
          r={ring.r}
          fill="#04182f"
          stroke="#fff"
          strokeWidth="2.5"
        />
      </motion.g>
      <g
        className="heart-lit"
        style={{ transformBox: "fill-box", transformOrigin: "center" }}
      >
        <image
          href="/heart/still/small.webp"
          x={lit.x - HEART.width / 2}
          y={lit.y - HEART.height / 2}
          {...HEART}
        />
      </g>

      <motion.g
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
      >
        <circle
          cx={lens.x}
          cy={lens.y}
          r={lens.r}
          fill={`url(#hundred-${name}-lens)`}
        />
        <g clipPath={`url(#hundred-${name}-clip)`}>
          <image
            href="/heart/still/vsd.webp"
            x={lens.x - 785 * zoom}
            y={lens.y - 405 * zoom}
            width={1600 * zoom}
            height={800 * zoom}
          />
        </g>
        <circle
          cx={lens.x}
          cy={lens.y + 10 * zoom}
          r={56 * zoom}
          fill="none"
          stroke="#fff"
          strokeWidth="2.5"
        />
        <circle
          cx={lens.x}
          cy={lens.y}
          r={lens.r}
          fill="none"
          stroke="#fff"
          strokeWidth="5"
        />
      </motion.g>
    </svg>
  );
}
