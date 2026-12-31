import type { Metadata } from "next";
import { Suspense } from "react";

import { HeartAtlas } from "@/features/heart/components/heart-atlas";
import { HeartCredits } from "@/features/heart/components/heart-credits";

export const metadata: Metadata = { title: "3D Heart" };

/** A learning reference inside the portal. It is not linked to any case. */
export default function DoctorHeartAtlasPage() {
  return (
    <div className="space-y-8">
      <h1 className="sr-only">3D heart</h1>
      <Suspense fallback={<div className="min-h-[38rem]" />}>
        <HeartAtlas />
      </Suspense>
      <HeartCredits className="max-w-4xl text-sm leading-6 text-muted-foreground" />
    </div>
  );
}
