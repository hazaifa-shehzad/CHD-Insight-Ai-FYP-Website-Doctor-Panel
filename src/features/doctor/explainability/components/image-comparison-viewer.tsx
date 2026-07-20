"use client";

import { useState } from "react";
import { HiOutlineSquares2X2, HiOutlineViewColumns } from "react-icons/hi2";

import type { ExplainabilityImage } from "../types/explainability.types";
import { ComparisonSlider } from "./comparison-slider";
import { HeatmapImageViewer } from "./heatmap-image-viewer";
import { OriginalImageViewer } from "./original-image-viewer";

type ComparisonMode = "slider" | "side-by-side";

interface ImageComparisonViewerProps {
  originalImage: ExplainabilityImage;
  heatmapImage: ExplainabilityImage;
}

export function ImageComparisonViewer({
  originalImage,
  heatmapImage,
}: ImageComparisonViewerProps) {
  const [mode, setMode] = useState<ComparisonMode>("slider");

  return (
    <section aria-labelledby="image-evidence-title" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-primary">Image evidence</p>
          <h2
            id="image-evidence-title"
            className="text-xl font-semibold text-foreground"
          >
            Ultrasound attention review
          </h2>
        </div>

        <div
          className="inline-flex rounded-lg border border-border bg-card p-1"
          role="group"
          aria-label="Image comparison layout"
        >
          <button
            type="button"
            onClick={() => setMode("slider")}
            aria-pressed={mode === "slider"}
            className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <HiOutlineViewColumns aria-hidden="true" className="size-4" />
            Slider
          </button>
          <button
            type="button"
            onClick={() => setMode("side-by-side")}
            aria-pressed={mode === "side-by-side"}
            className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <HiOutlineSquares2X2 aria-hidden="true" className="size-4" />
            Side by side
          </button>
        </div>
      </div>

      {mode === "slider" ? (
        <ComparisonSlider
          beforeImage={originalImage}
          afterImage={heatmapImage}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <OriginalImageViewer image={originalImage} priority />
          <HeatmapImageViewer image={heatmapImage} />
        </div>
      )}
    </section>
  );
}
