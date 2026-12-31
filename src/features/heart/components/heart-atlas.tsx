"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiExternalLink } from "react-icons/fi";

import { HeartCanvas } from "@/features/heart/components/heart-canvas";
import { HeartModeSwitch } from "@/features/heart/components/heart-mode-switch";
import { LearningNote } from "@/features/heart/components/learning-note";
import {
  HEARTS,
  HEART_MODES,
  HEART_ORDER,
  type HeartId,
  type HeartMode,
} from "@/features/heart/data/conditions";

const isHeart = (value: string | null): value is HeartId =>
  value !== null && (HEART_ORDER as string[]).includes(value);
const isMode = (value: string | null): value is HeartMode =>
  HEART_MODES.some(({ id }) => id === value);

/**
 * The healthy heart and eight types of CHD, side by side with plain words.
 * The choice lives in the address bar, so a view can be shared as a link.
 *
 * This is a learning reference. Do not connect it to a patient's result: the
 * model reports CHD or Non-CHD and does not know the type or the place.
 */
export function HeartAtlas() {
  const params = useSearchParams();
  const listRef = useRef<HTMLUListElement>(null);
  const [comparing, setComparing] = useState<HeartId | null>(null);

  const type = params.get("type");
  const wantedView = params.get("view");
  const id: HeartId = isHeart(type) ? type : "normal";
  const heart = HEARTS[id];
  const mode = isMode(wantedView) ? wantedView : heart.start;
  const healthy = comparing === id;
  const hidden = id !== "normal" && !healthy && !heart.labels[mode];

  const show = (nextId: HeartId, nextMode: HeartMode) => {
    const next = new URLSearchParams(params);
    next.set("type", nextId);
    next.set("view", nextMode);
    window.history.replaceState(null, "", `?${next.toString()}`);
  };

  // on a phone the list is a row that scrolls sideways
  useEffect(() => {
    const list = listRef.current;
    const chosen = list?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (!list || !chosen || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({
      left: chosen.offsetLeft - (list.clientWidth - chosen.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [id]);

  return (
    <div className="@container">
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:gap-6 @6xl:h-[min(48rem,calc(100svh-11rem))] @6xl:min-h-[31.5rem] short:@6xl:min-h-[28.5rem] @6xl:grid-cols-[17rem_minmax(0,1fr)_20rem]">
        <ul
          ref={listRef}
          aria-label="Hearts"
          className="relative flex gap-1 overflow-x-auto pb-1 @4xl:col-span-2 @6xl:col-span-1 @6xl:flex-col @6xl:justify-between @6xl:overflow-visible @6xl:pb-0"
        >
          {HEART_ORDER.map((item) => (
            <li key={item} className="shrink-0">
              <button
                type="button"
                aria-pressed={item === id}
                onClick={() => {
                  setComparing(null);
                  show(item, HEARTS[item].start);
                }}
                className={`flex w-28 flex-col items-start gap-2 rounded-lg p-1.5 text-left [@media(max-height:50rem)]:@6xl:p-1 text-sm font-semibold leading-tight transition-colors @6xl:w-full @6xl:flex-row @6xl:items-center @6xl:gap-3 @6xl:text-[0.9375rem] ${
                  item === id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                }`}
              >
                <span className="relative block h-16 w-full shrink-0 overflow-hidden rounded-md bg-navy @6xl:size-14 [@media(max-height:50rem)]:@6xl:size-10">
                  <Image
                    src={`/heart/still/${item}.webp`}
                    alt=""
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                </span>
                {HEARTS[item].short}
              </button>
            </li>
          ))}
        </ul>

        <div className="relative flex flex-col gap-3 @4xl:h-[clamp(22rem,calc(100svh-19rem),36rem)] @6xl:h-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <HeartModeSwitch mode={mode} onChange={(next) => show(id, next)} />
            {id === "normal" ? null : (
              <button
                type="button"
                aria-pressed={healthy}
                onClick={() => setComparing(healthy ? null : id)}
                className={`min-h-12 rounded-lg border px-4 text-[0.9375rem] font-semibold transition-colors ${
                  healthy
                    ? "border-navy bg-navy text-white"
                    : "border-border bg-card text-foreground hover:bg-muted"
                }`}
              >
                {healthy ? "Showing a healthy heart" : "Compare with healthy"}
              </button>
            )}
          </div>
          <HeartCanvas
            heart={id}
            mode={mode}
            healthy={healthy}
            softEdges
            className="h-[58svh] min-h-96 @4xl:h-auto @4xl:min-h-0 @4xl:flex-1"
          />
          {hidden ? (
            <button
              type="button"
              onClick={() => show(id, "inside")}
              className="min-h-11 rounded-lg border border-border bg-card px-4 text-[0.9375rem] font-semibold hover:bg-muted @4xl:absolute @4xl:bottom-4 @4xl:left-0"
            >
              This one is inside. Open the heart
            </button>
          ) : null}
        </div>

        <section
          aria-live="polite"
          aria-label="About this heart"
          className="flex flex-col gap-6 @6xl:overflow-y-auto @6xl:pr-1 [@media(max-height:50rem)]:@6xl:gap-4"
        >
          <div>
            <h2 className="text-2xl font-bold leading-tight tracking-[-0.02em]">
              {heart.name}
            </h2>
            <p className="mt-3 leading-7">{heart.what}</p>
          </div>
          <Fact
            title={id === "normal" ? "How it is built" : "Where it is"}
            text={`${heart.where}.`}
          />
          <Fact title="What the blood does" text={heart.blood} />
          {heart.source ? (
            <a
              href={heart.source.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-primary-strong underline decoration-primary/30 underline-offset-[6px] hover:decoration-primary"
            >
              Read more at {heart.source.label === "CDC" ? "the CDC" : "the AHA"}
              <FiExternalLink aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : null}
          <LearningNote className="mt-auto @6xl:sticky @6xl:bottom-0 rounded-lg bg-muted p-4 text-sm leading-6 [@media(max-height:50rem)]:@6xl:px-4 [@media(max-height:50rem)]:@6xl:py-2.5" />
        </section>
      </div>
    </div>
  );
}

function Fact({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <h3 className="text-base font-semibold tracking-normal">{title}</h3>
      <p className="mt-1 leading-7">{text}</p>
    </div>
  );
}
