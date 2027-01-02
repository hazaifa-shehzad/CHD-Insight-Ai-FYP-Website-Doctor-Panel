"use client";

import { useCallback, useState } from "react";
import { LuImageOff, LuLoaderCircle } from "react-icons/lu";
import { useStoredImage } from "../hooks/use-ultrasound-images";
import type { StoredImage } from "../types/ultrasound-image.types";

interface PreviewProps {
  alt: string;
  className?: string;
}

/** Shows a file held in memory. Its temporary address exists only while it is on screen. */
export function UltrasoundImagePreview({
  blob,
  alt,
  className = "",
  loading = false,
}: PreviewProps & { blob?: Blob; loading?: boolean }) {
  const [broken, setBroken] = useState<Blob>();
  const show = useCallback(
    (node: HTMLImageElement | null) => {
      if (!node || !blob) return;
      const url = URL.createObjectURL(blob);
      node.src = url;
      return () => {
        node.removeAttribute("src");
        URL.revokeObjectURL(url);
      };
    },
    [blob],
  );

  return (
    <span className={`relative block overflow-hidden bg-black ${className}`}>
      {blob && blob !== broken ? (
        // A private file in memory. next/image would send its address to the web server.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={show}
          alt={alt}
          className="absolute inset-0 size-full object-contain"
          onError={() => setBroken(blob)}
        />
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
          {loading ? (
            <LuLoaderCircle
              className="size-6 animate-spin motion-reduce:animate-none"
              aria-label="Loading image"
            />
          ) : (
            <>
              <LuImageOff className="size-6" aria-hidden="true" />
              <span className="text-sm font-medium">Preview unavailable</span>
            </>
          )}
        </span>
      )}
    </span>
  );
}

/** Fetches one stored image with the doctor's session and shows it. */
export function StoredImagePreview({
  image,
  ...props
}: PreviewProps & { image: StoredImage }) {
  const query = useStoredImage(image);
  return (
    <UltrasoundImagePreview
      {...props}
      blob={query.data}
      loading={query.isFetching}
    />
  );
}
