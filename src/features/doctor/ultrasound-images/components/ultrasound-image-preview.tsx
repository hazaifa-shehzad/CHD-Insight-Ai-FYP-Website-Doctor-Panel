"use client";

import Image from "next/image";
import { useState } from "react";
import { LuImageOff } from "react-icons/lu";

interface UltrasoundImagePreviewProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function UltrasoundImagePreview({
  src,
  alt,
  className = "",
  priority = false,
}: UltrasoundImagePreviewProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-black ${className}`}>
      {hasError || !src ? (
        <div className="flex h-full min-h-40 flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
          <LuImageOff className="size-6" aria-hidden="true" />
          <span className="text-xs font-medium">Preview unavailable</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-contain"
          onError={() => setHasError(true)}
        />
      )}
    </div>
  );
}
