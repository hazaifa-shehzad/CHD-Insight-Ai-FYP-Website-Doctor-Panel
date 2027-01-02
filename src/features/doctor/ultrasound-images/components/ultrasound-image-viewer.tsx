"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "motion/react";
import { useContext, useState } from "react";
import { LuRotateCcw, LuX, LuZoomIn, LuZoomOut } from "react-icons/lu";
import { WorkspaceVisible } from "@/auth/components/doctor-access-gate";
import { StoredImagePreview } from "@/features/ultrasound-images/components/ultrasound-image-preview";
import type { StoredImage } from "@/features/ultrasound-images/types/ultrasound-image.types";

interface UltrasoundImageViewerProps {
  image: StoredImage | null;
  title: string;
  onOpenChange: (open: boolean) => void;
}

export function UltrasoundImageViewer({
  image,
  title,
  onOpenChange,
}: UltrasoundImageViewerProps) {
  // The dialog sits outside the page, so it must also close itself during an access check.
  const visible = useContext(WorkspaceVisible);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const reduceMotion = useReducedMotion();

  const reset = () => {
    setZoom(1);
    setRotation(0);
  };

  return (
    <Dialog.Root
      open={Boolean(image) && visible}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) reset();
        onOpenChange(nextOpen);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" />
        <Dialog.Content asChild>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-50 flex flex-col bg-background sm:inset-4 sm:rounded-xl sm:border sm:border-border sm:shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
              <div className="min-w-0">
                <Dialog.Title className="truncate text-sm font-semibold text-foreground">
                  {title}
                </Dialog.Title>
                <Dialog.Description className="mt-0.5 text-xs text-muted-foreground">
                  {image?.width && image.height
                    ? `${image.width} × ${image.height} px`
                    : "Image preview"}
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="inline-flex size-10 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  aria-label="Close image viewer"
                >
                  <LuX className="size-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto bg-black p-4">
              {image ? (
                <div
                  className="relative aspect-[4/3] w-full max-w-5xl transition-transform duration-200 motion-reduce:transition-none"
                  style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }}
                >
                  <StoredImagePreview
                    image={image}
                    alt={title}
                    className="h-full rounded-lg"
                  />
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-center gap-2 border-t border-border bg-card px-4 py-3">
              <button
                type="button"
                onClick={() =>
                  setZoom((value) =>
                    Math.max(0.5, Number((value - 0.25).toFixed(2))),
                  )
                }
                disabled={zoom <= 0.5}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-50"
              >
                <LuZoomOut className="size-4" aria-hidden="true" />
                Zoom out
              </button>
              <span className="min-w-14 text-center text-sm font-semibold tabular-nums text-foreground">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((value) =>
                    Math.min(3, Number((value + 0.25).toFixed(2))),
                  )
                }
                disabled={zoom >= 3}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition hover:bg-muted disabled:opacity-50"
              >
                <LuZoomIn className="size-4" aria-hidden="true" />
                Zoom in
              </button>
              <button
                type="button"
                onClick={() => setRotation((value) => (value + 90) % 360)}
                className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background text-foreground transition hover:bg-muted"
                aria-label="Rotate image clockwise"
              >
                <LuRotateCcw
                  className="size-4 -scale-x-100"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
