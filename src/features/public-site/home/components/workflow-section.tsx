"use client";

import { motion, useInView } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { FiArrowRight, FiPause, FiPlay } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { Reveal } from "@/components/ui/reveal";
import { DemoMonitor } from "@/features/home/components/workflow-demo/demo-monitor";
import { DEMO_SCRIPT } from "@/features/home/components/workflow-demo/demo-script";
import { WorkflowDemo } from "@/features/home/components/workflow-demo/workflow-demo";
import { HOME_WORKFLOW_STEPS } from "@/features/home/constants/home.constants";
import { homeContent } from "@/features/home/content";
import { useCalmMotion } from "@/hooks/use-calm-motion";

/**
 * Four steps beside a small working copy of the portal. The steps play one
 * after the other while the section is on screen; a click starts that step.
 */
export function WorkflowSection() {
  const reduce = useCalmMotion();
  const demoRef = useRef<HTMLDivElement>(null);
  const inView = useInView(demoRef, { amount: 0.4 });
  const [play, setPlay] = useState({ step: 0, run: 0 });
  const [paused, setPaused] = useState(false);
  const { workflow } = homeContent;
  const playing = inView && !paused;

  const start = (step: number) => {
    setPaused(false);
    setPlay((now) => ({ step, run: now.run + 1 }));
  };

  return (
    <section className="own-screen bg-field">
      <div className="mx-auto w-full max-w-7xl px-4 grid gap-x-10 gap-y-8 py-20 sm:px-6 lg:grid-cols-[minmax(20rem,1fr)_minmax(0,min(64%,calc((100svh-14rem)*1.579)))] lg:gap-x-12 lg:gap-y-5 lg:px-10 lg:py-[clamp(2.25rem,7svh,7rem)] short:gap-y-3">
        <Reveal className="max-w-3xl lg:self-end">
          <h2 className="text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[clamp(1.875rem,3vw,2.75rem)]">
            {workflow.title}
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 short:mt-2 short:text-base short:leading-7">
            {workflow.description}
          </p>
        </Reveal>
          <Reveal className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div ref={demoRef}>
              <DemoMonitor
                footer={
                  reduce ? null : (
                    <button
                      type="button"
                      onClick={() => setPaused((value) => !value)}
                      className="flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-foreground transition-colors hover:bg-accent"
                    >
                      {paused ? (
                        <FiPlay aria-hidden="true" />
                      ) : (
                        <FiPause aria-hidden="true" />
                      )}
                      {paused ? "Play" : "Pause"}
                    </button>
                  )
                }
              >
                <WorkflowDemo
                  step={play.step}
                  run={play.run}
                  playing={playing}
                  label={HOME_WORKFLOW_STEPS[play.step].demoLabel}
                  onEnd={() =>
                    setPlay((now) => ({
                      step: (now.step + 1) % HOME_WORKFLOW_STEPS.length,
                      run: now.run + 1,
                    }))
                  }
                />
              </DemoMonitor>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-start-1 lg:row-start-2 lg:self-start">
            <ol className="space-y-2 lg:-ml-5 short:space-y-0.5">
              {HOME_WORKFLOW_STEPS.map((item, index) => {
                const open = index === play.step;
                return (
                  <li
                    key={item.step}
                    className={`rounded-xl transition-colors duration-500 ${
                      open ? "bg-card" : ""
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={`workflow-step-${item.step}`}
                      onClick={() => start(index)}
                      className={`min-h-12 w-full rounded-xl px-5 py-3 text-left short:min-h-11 short:py-2 text-lg font-bold leading-snug tracking-[-0.01em] transition-colors ${
                        open ? "text-primary-strong" : "hover:bg-card/60"
                      }`}
                    >
                      {item.title}
                    </button>
                    <div
                      id={`workflow-step-${item.step}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                        open
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                      inert={!open}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 leading-7">{item.description}</p>
                        <StepBeat
                          key={open ? `${index}-${play.run}` : "closed"}
                          seconds={DEMO_SCRIPT[index].length}
                          playing={open && playing && !reduce}
                        />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Link
              href="/how-it-works"
              className={`${buttonStyles.link} mt-4 short:mt-1 px-5 lg:px-0`}
            >
              {workflow.action}
              <FiArrowRight aria-hidden="true" />
            </Link>
          </Reveal>
      </div>
    </section>
  );
}

const BEAT = "M0 14H126l5-5 5 5h6l5-12 8 23 6-11h7l4-4 5 4H300";

/** The heartbeat line from the logo, drawn while the step plays. */
function StepBeat({ seconds, playing }: { seconds: number; playing: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 28"
      fill="none"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      className="mt-2 h-auto w-full px-5 pb-3 motion-reduce:hidden"
    >
      <path d={BEAT} stroke="var(--border)" />
      <motion.path
        d={BEAT}
        stroke="var(--primary)"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: playing ? 1 : 0 }}
        transition={{ duration: playing ? seconds : 0.4, ease: "linear" }}
      />
    </svg>
  );
}
