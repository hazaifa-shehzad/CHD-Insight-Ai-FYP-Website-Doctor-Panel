"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { Fragment, useState } from "react";

import { Reveal } from "@/components/ui/reveal";
import {
  HOME_CLINICAL_INPUTS,
  HOME_ULTRASOUND_VIEWS,
} from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";
import { useCalmMotion } from "@/hooks/use-calm-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/** The two kinds of evidence in the study: the scan and the clinical record. */
export function StudySection() {
  const { study } = homeContent;

  return (
    <section className="own-screen room beat-paper overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 lg:px-10 lg:pt-[clamp(2.25rem,7svh,7rem)]">
        <Reveal className="max-w-3xl short:max-w-none">
          <h2 className="text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl short:text-4xl">
            {study.title}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 short:mt-2 short:max-w-none short:text-base short:leading-6">
            {study.description}
          </p>
        </Reveal>
        <div className="mt-10 grid gap-12 lg:mt-[clamp(1.25rem,4svh,3.5rem)] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-10">
          <Reveal>
            <ViewPicker />
          </Reveal>
          <Reveal delay={0.12}>
            <ClinicalChart />
          </Reveal>
        </div>
        <JoiningLines />
      </div>
    </section>
  );
}

function ViewPicker() {
  const reduce = useCalmMotion();
  const [active, setActive] = useState(0);
  const view = HOME_ULTRASOUND_VIEWS[active];
  const { study } = homeContent;

  return (
    <>
      <h3 className="text-2xl font-bold tracking-[-0.02em]">{study.views}</h3>
      <div className="mt-5 grid gap-4 short:mt-3 xl:grid-cols-[minmax(0,min(100%,calc((100svh-18rem)*1.375)))_minmax(11rem,1fr)] xl:gap-5">
      <div className="relative aspect-[960/698] self-start overflow-hidden rounded-xl bg-[#030c18]">
        <AnimatePresence initial={false}>
          <motion.div
            key={view.id}
            className="absolute inset-0"
            initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            exit={{ opacity: 0.99 }}
            transition={{ duration: reduce ? 0 : 1, ease: [0.6, 0.05, 0.25, 1] }}
          >
            <span className="absolute inset-0 bg-[#030c18]" />
            <Image
              src={`/demo/views/${view.id}.webp`}
              alt={`Illustration of the ${view.title.toLowerCase()}`}
              fill
              sizes="(max-width: 1024px) 92vw, 56vw"
              className="object-contain"
            />
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: reduce ? 0 : 0.8, ease: EASE }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
              >
                {view.labels.map(({ text, side, from, to }) => (
                  <line
                    key={text}
                    x1={from[0] + (side === "left" ? 1 : -1)}
                    y1={from[1]}
                    x2={to[0]}
                    y2={to[1]}
                    stroke="#7edbe9"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
              {view.labels.map(({ text, side, from, to }) => (
                <Fragment key={text}>
                  <span
                    className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-beat"
                    style={{ left: `${to[0]}%`, top: `${to[1]}%` }}
                  />
                  <span
                    className="scan-label"
                    style={{
                      top: `${from[1]}%`,
                      ...(side === "left"
                        ? { right: `${100 - from[0]}%`, textAlign: "right" }
                        : { left: `${from[0]}%` }),
                      maxWidth: `${side === "left" ? from[0] - 1 : 99 - from[0]}%`,
                    }}
                  >
                    {text}
                  </span>
                </Fragment>
              ))}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-1">
        {HOME_ULTRASOUND_VIEWS.map((item, index) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={`flex h-full min-h-14 w-full short:min-h-11 short:py-2 items-center rounded-lg px-4 py-3 text-left text-[0.9375rem] font-semibold leading-snug transition-colors ${
                index === active
                  ? "bg-primary text-primary-foreground"
                  : "bg-card hover:bg-accent"
              }`}
            >
              {item.title}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-lg leading-7 short:text-base short:leading-6" aria-live="polite">
        {view.description}
      </p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        {study.viewsNote}
      </p>
      </div>
      </div>
    </>
  );
}

function ClinicalChart() {
  const { study } = homeContent;

  return (
    <>
      <h3 className="text-2xl font-bold tracking-[-0.02em]">{study.inputs}</h3>
      <div className="chart-paper mt-5 rounded-xl px-6 py-6 sm:px-8 sm:py-7 xl:px-6 xl:py-5 short:mt-3 short:py-4">
        <dl className="space-y-4 xl:space-y-3 short:space-y-1.5">
          {HOME_CLINICAL_INPUTS.map((group) => (
            <div key={group.title}>
              <dt className="text-lg short:text-base font-bold tracking-[-0.01em]">
                {group.title}
              </dt>
              <dd className="mt-0.5 leading-7 xl:leading-6 short:mt-0 short:text-sm short:leading-5">{asSentence(group.fields)}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">
        {study.inputsNote}
      </p>
    </>
  );
}

/** Only the first word of the list keeps its capital. */
function asSentence(fields: readonly string[]) {
  return fields
    .map((field, index) => (index ? field.toLowerCase() : field))
    .join(", ");
}

/** Both kinds of evidence run together and arrive as one heartbeat. */
function JoiningLines() {
  const reduce = useCalmMotion();
  const line = {
    fill: "none",
    stroke: "var(--color-beat)",
    className: "[stroke-width:3] max-sm:[stroke-width:7]",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    initial: reduce ? false : { pathLength: 0 },
    whileInView: { pathLength: 1 },
    viewport: { once: true, amount: 0.5 },
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 190"
      className="mt-6 h-auto w-full xl:mx-auto xl:h-32 xl:w-auto short:mt-3 short:h-20"
    >
      {["M340 0C340 80 470 96 600 96", "M960 0C960 80 760 96 600 96"].map(
        (d, index) => (
          <motion.path
            key={d}
            d={d}
            {...line}
            transition={{
              duration: 1.1,
              delay: index * 0.15,
              ease: [0.5, 0.05, 0.4, 1],
            }}
          />
        ),
      )}
      <motion.path
        d="M600 96v22l-9 7 24 9-38 14 26 9-3 8v25"
        {...line}
        transition={{ duration: 0.9, delay: 1.1, ease: [0.3, 0.1, 0.3, 1] }}
      />
    </svg>
  );
}
