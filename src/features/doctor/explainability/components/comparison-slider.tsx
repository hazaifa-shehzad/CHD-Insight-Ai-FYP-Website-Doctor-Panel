"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { HiMiniArrowsRightLeft } from "react-icons/hi2";

import type { ExplainabilityImage } from "../types/explainability.types";
import { clampPercentage } from "../utils/explainability.utils";

interface ComparisonSliderProps {
  beforeImage: ExplainabilityImage;
  afterImage: ExplainabilityImage;
}

export function ComparisonSlider({
  beforeImage,
  afterImage,
}: ComparisonSliderProps) {
  const inputId = useId();
  const [position, setPosition] = useState(50);
  const safePosition = clampPercentage(position);

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <figcaption className="text-sm font-medium text-foreground">
          Interactive comparison
        </figcaption>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{beforeImage.label}</span>
          <HiMiniArrowsRightLeft aria-hidden="true" className="size-4" />
          <span>{afterImage.label}</span>
        </div>
      </div>

      <div className="relative aspect-[3/2] select-none overflow-hidden bg-muted">
        <Image
          fill
          unoptimized
          src={afterImage.src}
          alt={afterImage.alt}
          sizes="(max-width: 1024px) 100vw, 70vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - safePosition}% 0 0)` }}
        >
          <Image
            fill
            unoptimized
            src={beforeImage.src}
            alt={beforeImage.alt}
            sizes="(max-width: 1024px) 100vw, 70vw"
            className="object-cover"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.35)]"
          style={{ left: `${safePosition}%` }}
        >
          <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/80 bg-slate-950/75 text-white shadow-lg">
            <HiMiniArrowsRightLeft className="size-5" />
          </span>
        </div>

        <label htmlFor={inputId} className="sr-only">
          Adjust the image comparison position
        </label>
        <input
          id={inputId}
          type="range"
          min={0}
          max={100}
          value={safePosition}
          onChange={(event) => setPosition(Number(event.target.value))}
          className="absolute inset-0 z-10 h-full w-full cursor-col-resize opacity-0 focus-visible:opacity-100 focus-visible:outline-none"
          aria-valuetext={`${safePosition}% original image visible`}
        />
      </div>
    </figure>
  );
}
