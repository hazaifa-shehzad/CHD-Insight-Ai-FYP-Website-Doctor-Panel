import Image from "next/image";
import { HiOutlineFire } from "react-icons/hi2";

import type { ExplainabilityImage } from "../types/explainability.types";

interface HeatmapImageViewerProps {
  image: ExplainabilityImage;
}

export function HeatmapImageViewer({ image }: HeatmapImageViewerProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          <HiOutlineFire aria-hidden="true" className="size-4 text-primary" />
          {image.label}
        </span>
        <span className="text-xs text-muted-foreground">
          Warm areas = higher attention
        </span>
      </div>
      <div className="relative aspect-[3/2] bg-muted">
        <Image
          fill
          unoptimized
          src={image.src}
          alt={image.alt}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </figure>
  );
}
