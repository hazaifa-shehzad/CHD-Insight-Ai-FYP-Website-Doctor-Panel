"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
  /** 0 is far away and 1 is close. */
  near: number;
}

/** Rings of points along the way from input to answer. */
const RINGS = [
  { along: -0.27, radius: 0.3, count: 5 },
  { along: 0, radius: 0.4, count: 7 },
  { along: 0.27, radius: 0.3, count: 5 },
];
/** Where the two inputs arrive and the two answers leave. They stay still. */
const PORT = { along: 0.467, across: 0.221 };
const YAW = 0.5;
const SIGNALS = 14;
const TURN_SECONDS = 24;

/**
 * A neural network in 3D: layers of points that turn slowly while signals run
 * through them. Only a picture of an AI model, not the real one's structure.
 * It runs left to right, or top to bottom when its box is taller than wide.
 */
export function NetworkModel({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return undefined;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;

    const draw = (time: number) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const pixels = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
        [canvas.width, canvas.height] = pixels;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);

      const down = height > width;
      const length = down ? height : width;
      const breadth = down ? width : height;
      const toScreen = (along: number, across: number, near: number): Point =>
        down
          ? { x: width / 2 + across, y: height / 2 + along, near }
          : { x: width / 2 + along, y: height / 2 + across, near };
      const port = (side: number, half: number) =>
        toScreen(
          side * PORT.along * length,
          half * PORT.across * breadth,
          0.75,
        );

      const spin = (time / TURN_SECONDS) * Math.PI * 2;
      const layers: Point[][] = [
        [port(-1, -1), port(-1, 1)],
        ...RINGS.map((ring, index) =>
          Array.from({ length: ring.count }, (_, i) => {
            const angle = spin + index * 0.4 + (i / ring.count) * Math.PI * 2;
            const depth = Math.cos(angle) * ring.radius * breadth;
            const along =
              ring.along * length * Math.cos(YAW) + depth * Math.sin(YAW) * 0.7;
            const scale = 1 + (depth / breadth) * 0.25;
            return toScreen(
              along,
              Math.sin(angle) * ring.radius * breadth * scale,
              0.5 + depth / (2 * RINGS[1].radius * breadth),
            );
          }),
        ),
        [port(1, -1), port(1, 1)],
      ];

      context.lineWidth = Math.max(1, breadth / 150);
      for (let layer = 0; layer < layers.length - 1; layer += 1) {
        for (const from of layers[layer]) {
          for (const to of layers[layer + 1]) {
            const near = (from.near + to.near) / 2;
            context.strokeStyle = `rgb(169 234 244 / ${0.1 + near * 0.34})`;
            context.beginPath();
            context.moveTo(from.x, from.y);
            context.lineTo(to.x, to.y);
            context.stroke();
          }
        }
      }

      if (!still.matches) {
        for (let i = 0; i < SIGNALS; i += 1) {
          const progress = (time / 3.6 + i / SIGNALS) % 1;
          const trip = Math.floor(time / 3.6 + i / SIGNALS);
          const steps = progress * (layers.length - 1);
          const layer = Math.floor(steps);
          const part = steps - layer;
          // a fixed route for each trip, shared equally between both answers
          const pick = (at: number) =>
            layers[at][(i + trip + at * (i % 3)) % layers[at].length];
          const from = pick(layer);
          const to = pick(layer + 1);
          context.fillStyle = "#fff";
          context.beginPath();
          context.arc(
            from.x + (to.x - from.x) * part,
            from.y + (to.y - from.y) * part,
            breadth / 85,
            0,
            Math.PI * 2,
          );
          context.fill();
        }
      }

      layers
        .flatMap((layer, index) =>
          layer.map((point) => ({
            ...point,
            end: index === 0 || index === layers.length - 1,
          })),
        )
        .sort((a, b) => a.near - b.near)
        .forEach(({ x, y, near, end }) => {
          const size = breadth * (end ? 0.045 : 0.03 + near * 0.026);
          const shade = context.createRadialGradient(
            x - size * 0.35,
            y - size * 0.4,
            size * 0.1,
            x,
            y,
            size,
          );
          shade.addColorStop(0, "#fff");
          shade.addColorStop(
            0.45,
            end ? "#e3f7fb" : near > 0.5 ? "#a9eaf4" : "#6cc3d3",
          );
          shade.addColorStop(
            1,
            end ? "#8fbccb" : near > 0.5 ? "#2ba3bb" : "#1b7f95",
          );
          context.fillStyle = shade;
          context.beginPath();
          context.arc(x, y, size, 0, Math.PI * 2);
          context.fill();
        });
    };

    const loop = (now: number) => {
      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };
    // it only runs while it can be seen
    const update = () => {
      cancelAnimationFrame(frame);
      if (still.matches) draw(2);
      else if (visible) frame = requestAnimationFrame(loop);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const sized = new ResizeObserver(update);
    seen.observe(canvas);
    sized.observe(canvas);
    still.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      sized.disconnect();
      still.removeEventListener("change", update);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
