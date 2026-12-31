import type { Metadata } from "next";
import { Suspense } from "react";

import { HeartAtlas } from "@/features/heart/components/heart-atlas";

export const metadata: Metadata = {
  title: "3D Heart",
  description:
    "Turn a 3D heart, open it, and see where eight common types of congenital heart disease are.",
};

export default function HeartAtlasPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pb-24 short:pt-5">
      <div className="mb-6 short:mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          The heart in 3D
        </h1>
        <p className="text-lg">
          Drag to turn it. Pick a type to see where it is.
        </p>
      </div>
      <Suspense fallback={<div className="min-h-[38rem]" />}>
        <HeartAtlas />
      </Suspense>
    </main>
  );
}
