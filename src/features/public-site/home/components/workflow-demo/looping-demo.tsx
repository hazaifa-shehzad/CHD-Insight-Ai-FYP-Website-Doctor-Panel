"use client";

import { useInView } from "motion/react";
import { useRef, useState } from "react";

import { DemoMonitor } from "./demo-monitor";
import { WorkflowDemo } from "./workflow-demo";

/** One step of the portal, played again and again while it is on screen. */
export function LoopingDemo({ step, label }: { step: number; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.45 });
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);

  return (
    <div ref={ref}>
      <DemoMonitor
        footer={
          <button
            type="button"
            className="min-h-11 rounded-md px-3 font-semibold text-foreground transition-colors hover:bg-accent motion-reduce:hidden"
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? "Play" : "Pause"}
          </button>
        }
      >
        <WorkflowDemo
          step={step}
          run={run}
          playing={inView && !paused}
          label={label}
          onEnd={() => setRun((value) => value + 1)}
        />
      </DemoMonitor>
    </div>
  );
}
