"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiArrowRight } from "react-icons/fi";

import { buttonStyles } from "@/components/ui/button-styles";
import { homeContent } from "@/features/home/content";
import { HeartCanvas } from "@/features/heart/components/heart-canvas";
import { LearningNote } from "@/features/heart/components/learning-note";
import {
  HEARTS,
  HEART_ORDER,
  type CameraView,
  type HeartId,
  type HeartMode,
} from "@/features/heart/data/conditions";

type Chapter = "hero" | "circuits" | "defect" | "types";

const HERO_VIEW: CameraView = {
  yaw: -6,
  pitch: 5,
  size: 2.02,
  target: [0, -0.03, 0],
  sway: 9,
};

const CIRCUITS_VIEW: CameraView = {
  ...HEARTS.normal.views.flow,
  target: HERO_VIEW.target,
};

type Frame = Pick<CameraView, "size" | "target">;
/** An opened heart, whole and in the middle of the stage. */
const WHOLE: Frame = { size: 1.72, target: [0, 0.5, -0.1] };
/** These are seen from the side or from above, so their middle is elsewhere. */
const TURNED: Partial<Record<HeartId, Frame>> = {
  pda: { size: 2.02, target: [0.1, -0.14, -0.2] },
  coa: { size: 2.24, target: [0.1, 0.02, -0.2] },
  pvs: { size: 1.6, target: [0.05, 0.8, 0] },
};

/** The atlas moves in close. Here the whole heart stays on screen. */
const stageView = (id: HeartId): CameraView => ({
  ...HEARTS[id].views[HEARTS[id].start],
  ...(TURNED[id] ?? WHOLE),
});
const STAGE_VIEWS = Object.fromEntries(
  HEART_ORDER.map((id) => [id, stageView(id)]),
) as Record<HeartId, CameraView>;

const TYPE_IDS = HEART_ORDER.filter((id) => id !== "normal");

/**
 * The heart stays on screen while the text beside it scrolls. Each chapter
 * asks the same heart to show something else.
 */
export function HeartStage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState<Chapter>("hero");
  const [type, setType] = useState<HeartId>("tga");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    // on a phone the heart covers the top half, so read the line lower down
    const wide = window.matchMedia("(min-width: 64rem)").matches;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setChapter((entry.target as HTMLElement).dataset.chapter as Chapter);
          }
        });
      },
      { rootMargin: wide ? "-55% 0px -44% 0px" : "-78% 0px -21% 0px" },
    );
    root
      .querySelectorAll("[data-chapter]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const scenes: Record<
    Chapter,
    { heart: HeartId; mode: HeartMode; view?: CameraView; labels: boolean }
  > = {
    hero: { heart: "normal", mode: "outside", view: HERO_VIEW, labels: false },
    circuits: {
      heart: "normal",
      mode: "flow",
      view: CIRCUITS_VIEW,
      labels: true,
    },
    defect: {
      heart: "vsd",
      mode: "inside",
      view: STAGE_VIEWS.vsd,
      labels: true,
    },
    types: {
      heart: type,
      mode: HEARTS[type].start,
      view: STAGE_VIEWS[type],
      labels: true,
    },
  };
  const scene = scenes[chapter];
  const selected = HEARTS[type];

  return (
    <div
      ref={rootRef}
      className="room beat-paper relative lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <section
        data-chapter="hero"
        className="stage-text pb-6 pt-12 sm:pt-16 lg:row-start-1 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center lg:py-16 short:py-8"
      >
        <h1 className="max-w-xl text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl lg:w-max lg:max-w-[10.5em] lg:text-[clamp(2.25rem,min(3.4vw,6.6svh),3.875rem)]">
          {homeContent.hero.title}
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-8">
          {homeContent.hero.description}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/login" className={buttonStyles.primary}>
            {homeContent.hero.primaryAction}
          </Link>
          <Link href="/heart-atlas" className={buttonStyles.link}>
            {homeContent.hero.secondaryAction}
          </Link>
        </div>
        <p className="mt-8 max-w-md leading-7 text-muted-foreground">
          {homeContent.hero.assurance}
        </p>
      </section>

      <div className="stage-canvas">
        <HeartCanvas
          heart={scene.heart}
          mode={scene.mode}
          view={scene.view}
          labels={scene.labels}
          controls={false}
          className="h-full"
        />
        <p
          className={`pointer-events-none absolute inset-x-0 bottom-3 text-center text-base font-semibold text-foreground transition-opacity duration-500 lg:bottom-5 lg:left-[41.6%] ${
            chapter === "hero" ? "opacity-100" : "opacity-0"
          }`}
        >
          Drag to turn the heart
        </p>
      </div>

      <div className="lg:col-start-1 lg:row-start-2">
        <StageText
          chapter="circuits"
          title={homeContent.circuits.title}
          description={homeContent.circuits.description}
        />
        <StageText
          chapter="defect"
          title={homeContent.defect.title}
          description={homeContent.defect.description}
        />
        <section
          data-chapter="types"
          className="stage-text flex flex-col justify-center pb-24 pt-10 lg:min-h-svh lg:pb-5 lg:pt-[5.5rem] short:pb-3 short:pt-20"
        >
          <h2 className="max-w-lg text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[clamp(2rem,3vw,3rem)] short:text-[1.75rem]">
            {homeContent.types.title}
          </h2>
          <p className="mt-3 max-w-lg text-lg leading-8 short:mt-1 short:text-base short:leading-7">
            {homeContent.types.description}
          </p>
          <ul className="-mx-3 mt-4 grid max-w-xl gap-1.5 sm:grid-cols-2 short:mt-2 short:gap-1">
            {TYPE_IDS.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={type === id}
                  onClick={() => setType(id)}
                  className={`min-h-11 w-full rounded-lg px-3 py-1.5 short:min-h-9 short:py-1 short:text-[0.9375rem] text-left font-semibold leading-snug transition-colors ${
                    type === id
                      ? "bg-primary text-primary-foreground"
                      : "bg-card/70 hover:bg-accent"
                  }`}
                >
                  {HEARTS[id].short}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 min-h-[5.25rem] max-w-lg leading-7 short:mt-2 short:min-h-[4.5rem] short:text-[0.9375rem] short:leading-6" aria-live="polite">
            <strong className="font-semibold">{selected.where}.</strong>{" "}
            {selected.what}
          </p>
          <Link href={`/heart-atlas?type=${type}`} className={buttonStyles.link}>
            {homeContent.types.action}
            <FiArrowRight aria-hidden="true" />
          </Link>
          <LearningNote className="mt-2 max-w-md text-sm leading-6 text-muted-foreground short:mt-0 short:max-w-lg short:leading-5" />
        </section>
      </div>
    </div>
  );
}

function StageText({
  chapter,
  title,
  description,
}: {
  chapter: Chapter;
  title: string;
  description: string;
}) {
  return (
    <section
      data-chapter={chapter}
      className="stage-text flex min-h-[62svh] flex-col pt-10 lg:min-h-svh lg:justify-center lg:py-16 short:py-8"
    >
      <h2 className="max-w-lg text-3xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-[clamp(2.25rem,3.3vw,3.25rem)]">
        {title}
      </h2>
      <p className="mt-5 max-w-lg text-lg leading-8">{description}</p>
    </section>
  );
}
