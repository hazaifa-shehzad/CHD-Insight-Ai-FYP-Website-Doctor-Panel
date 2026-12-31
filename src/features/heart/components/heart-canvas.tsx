"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { FiMinus, FiPlus, FiRotateCcw } from "react-icons/fi";

import {
  HEARTS,
  heartFile,
  type CameraView,
  type HeartFile,
  type HeartId,
  type HeartMode,
} from "@/features/heart/data/conditions";
import type { HeartEngine } from "@/features/heart/three/heart-engine";

interface HeartCanvasProps {
  heart: HeartId;
  mode: HeartMode;
  /** Shows the healthy heart from the same angle, opened in the same way. */
  healthy?: boolean;
  /** Overrides the view stored with the condition. */
  view?: CameraView;
  labels?: boolean;
  controls?: boolean;
  /** Fades the edges, so a close view does not end in a hard cut. */
  softEdges?: boolean;
  className?: string;
}

/** The live heart with its labels. Falls back to a still picture. */
export function HeartCanvas({
  heart,
  mode,
  healthy = false,
  view,
  labels = true,
  controls = true,
  softEdges = false,
  className = "",
}: HeartCanvasProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<HeartEngine | null>(null);
  const pointerRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);
  const [covered, setCovered] = useState(true);
  const [onCanvas, setOnCanvas] = useState<HeartFile | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const canvas = canvasRef.current;
    if (!frame || !canvas) return undefined;

    let cancelled = false;
    let engine: HeartEngine | null = null;
    let visible = false;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      if (!engine) return;
      if (visible && !document.hidden && !motion.matches) engine.start();
      else engine.stop();
    };

    // a layout can keep part of the frame free with --heart-inset (a percentage)
    const fit = () => {
      const share = parseFloat(
        getComputedStyle(frame).getPropertyValue("--heart-inset"),
      );
      engine?.resize(
        frame.clientWidth,
        frame.clientHeight,
        ((share || 0) / 100) * frame.clientWidth,
      );
    };

    // three.js is only fetched once the heart is close to the screen
    const boot = async () => {
      try {
        const { HeartEngine: Engine } = await import(
          "@/features/heart/three/heart-engine"
        );
        if (cancelled) return;
        engine = new Engine(canvas, {
          reducedMotion: motion.matches,
          onReady: () => setReady(true),
          onShown: setOnCanvas,
          onError: () => setFailed(true),
        });
        fit();
        engineRef.current = engine;
        frame.dispatchEvent(new Event("heart-ready"));
        update();
      } catch {
        if (!cancelled) setFailed(true);
      }
    };

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        nearby.disconnect();
        void boot();
      },
      { rootMargin: "300px" },
    );
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      update();
    });
    const sizes = new ResizeObserver(() => {
      fit();
    });
    nearby.observe(frame);
    onScreen.observe(frame);
    sizes.observe(frame);
    document.addEventListener("visibilitychange", update);

    return () => {
      cancelled = true;
      nearby.disconnect();
      onScreen.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", update);
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    const apply = () => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.setView(view ?? HEARTS[heart].views[mode]);
      engine.setMode(mode);
      void engine.setHeart(
        heartFile(healthy ? "normal" : heart, mode),
        mode === "inside" ? HEARTS[heart].insideFocus : HEARTS[heart].focus,
      );
    };
    apply();
    frame?.addEventListener("heart-ready", apply);
    return () => frame?.removeEventListener("heart-ready", apply);
  }, [heart, mode, healthy, view]);

  const { healthy: healthyLabels, labels: ownLabels } = HEARTS[heart];
  const found = healthy ? healthyLabels?.[mode] : ownLabels[mode];
  const shown = labels ? (found ?? []) : [];
  const drawn = HEARTS[healthy ? "normal" : heart];
  // while the next heart downloads the last one is still on the canvas
  const loading = onCanvas !== heartFile(drawn.id, mode);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    pointerRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    engineRef.current?.dragStart();
  };
  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const last = pointerRef.current;
    if (!last || last.id !== event.pointerId) return;
    engineRef.current?.drag(
      event.clientX - last.x,
      // a finger moving up or down scrolls the page instead
      event.pointerType === "touch" ? 0 : event.clientY - last.y,
    );
    last.x = event.clientX;
    last.y = event.clientY;
  };
  const onPointerEnd = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointerRef.current?.id !== event.pointerId) return;
    pointerRef.current = null;
    engineRef.current?.dragEnd();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-14, 0],
      ArrowRight: [14, 0],
      ArrowUp: [0, 10],
      ArrowDown: [0, -10],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      engineRef.current?.turn(...move);
    }
  };

  return (
    <div ref={frameRef} className={`heart-frame ${softEdges ? "heart-soft" : ""} ${className}`}>
      {covered || failed ? (
        <div
          className="heart-still"
          style={{ opacity: ready && !failed ? 0 : 1 }}
          onTransitionEnd={() => setCovered(false)}
        >
          <Image
            src={`/heart/still/${drawn.id}.webp`}
            alt={failed ? `${drawn.name}, still picture` : ""}
            fill
            loading="eager"
            sizes="(max-width: 1024px) 200vw, 120vw"
            className="object-cover"
          />
        </div>
      ) : null}
      <canvas
        ref={canvasRef}
        aria-label={`3D model: ${drawn.name}. ${drawn.where}. Use the arrow keys to turn it.`}
        role="img"
        tabIndex={0}
        className={`heart-canvas ${ready && !failed ? "opacity-100" : "opacity-0"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
      {ready && !failed && loading ? (
        <p className="heart-loading" aria-hidden="true">
          Loading the next heart
        </p>
      ) : null}
      {ready && !failed && !loading ? (
        <div className="heart-labels room" key={`${heart}-${mode}-${healthy}`}>
          {shown.map((label) => (
            <HeartTag
              key={label.text}
              engineRef={engineRef}
              label={label}
            />
          ))}
        </div>
      ) : null}
      {controls && ready && !failed ? (
        <div className="absolute bottom-4 right-4 flex overflow-hidden rounded-lg border border-border bg-card">
          <ToolButton
            label="Zoom out"
            onClick={() => engineRef.current?.zoom(1.2)}
          >
            <FiMinus aria-hidden="true" />
          </ToolButton>
          <ToolButton
            label="Zoom in"
            onClick={() => engineRef.current?.zoom(1 / 1.2)}
          >
            <FiPlus aria-hidden="true" />
          </ToolButton>
          <ToolButton
            label="Reset the view"
            onClick={() => engineRef.current?.resetView()}
          >
            <FiRotateCcw aria-hidden="true" />
          </ToolButton>
        </div>
      ) : null}
      <span className="sr-only" role="status">
        {failed
          ? "The 3D model could not be shown. A still picture is used."
          : loading
            ? "Loading the 3D model"
            : `Showing ${drawn.name}`}
      </span>
    </div>
  );
}

function ToolButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-11 place-items-center text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {children}
    </button>
  );
}

function HeartTag({
  engineRef,
  label,
}: {
  engineRef: React.RefObject<HeartEngine | null>;
  label: NonNullable<(typeof HEARTS)["normal"]["labels"]["outside"]>[number];
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || !ref.current) return undefined;
    engine.track(
      label.text,
      ref.current,
      label.at,
      label.side,
      label.ring,
      label.above,
    );
    return () => engine.untrack(label.text);
  }, [engineRef, label]);

  // on a small screen a chamber name steps aside when a label covers it
  useEffect(() => {
    const tag = ref.current;
    if (!label.chamber || !tag) return undefined;
    const check = () => {
      const own = tag.firstElementChild?.getBoundingClientRect();
      const others = tag.parentElement?.querySelectorAll("[data-label-text]");
      if (!own || !others) return;
      const covered = Array.from(others).some((other) => {
        const box = other.getBoundingClientRect();
        return (
          own.left < box.right &&
          own.right > box.left &&
          own.top < box.bottom &&
          own.bottom > box.top
        );
      });
      tag.toggleAttribute("data-covered", covered);
    };
    const timer = window.setInterval(check, 250);
    check();
    return () => window.clearInterval(timer);
  }, [label]);

  // names of the chambers are written inside the chambers themselves
  if (label.chamber) {
    return (
      <div ref={ref} className="heart-tag">
        <span className="heart-chamber">{label.text}</span>
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className="heart-tag"
      data-side={label.side}
      data-ring={label.ring ? "" : undefined}
      style={{ "--drop": `${label.drop ?? 0}px` } as React.CSSProperties}
    >
      <span className="heart-tag-mark" aria-hidden="true" />
      <span className="heart-tag-text" data-label-text="">
        {label.text}
        {label.note ? <small>{label.note}</small> : null}
      </span>
    </div>
  );
}
