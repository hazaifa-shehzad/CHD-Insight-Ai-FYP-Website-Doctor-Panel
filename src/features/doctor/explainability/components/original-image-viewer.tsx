import Image from "next/image";
import { HiOutlinePhoto } from "react-icons/hi2";

import type { ExplainabilityImage } from "../types/explainability.types";

interface OriginalImageViewerProps {
  image: ExplainabilityImage;
  priority?: boolean;
}

export function OriginalImageViewer({
  image,
  priority = false,
}: OriginalImageViewerProps) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-medium text-foreground">
        <HiOutlinePhoto aria-hidden="true" className="size-4 text-primary" />
        {image.label}
      </div>
      <div className="relative aspect-[3/2] bg-muted">
        <Image
          fill
          unoptimized
          priority={priority}
          src={image.src}
          alt={image.alt}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </figure>
  );
}
