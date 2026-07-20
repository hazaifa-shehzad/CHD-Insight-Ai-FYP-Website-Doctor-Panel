"use client";

import { useState } from "react";

import { ChdTypeCard } from "@/features/supported-chd/components/chd-type-card";
import { ChdTypeDetails } from "@/features/supported-chd/components/chd-type-details";
import { CHD_TYPES } from "@/features/supported-chd/constants/chd-types.constants";
import { supportedChdContent } from "@/features/supported-chd/content";
import { getChdTypeBySlug } from "@/features/supported-chd/utils/get-chd-type-by-slug";
import type { CHDTypeSlug } from "@/features/supported-chd/types/chd-type.types";

export function ChdTypesGrid() {
  const [selectedSlug, setSelectedSlug] = useState<CHDTypeSlug>(
    CHD_TYPES[0].slug,
  );
  const selectedType = getChdTypeBySlug(selectedSlug);
  const { types } = supportedChdContent;

  function handleSelect(slug: CHDTypeSlug) {
    setSelectedSlug(slug);
    window.requestAnimationFrame(() => {
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      document.getElementById("chd-type-details")?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    });
  }

  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            {types.eyebrow}
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            {types.title}
          </h2>
          <p className="mt-4 text-pretty leading-7 text-muted-foreground">
            {types.description}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHD_TYPES.map((chdType, index) => (
            <ChdTypeCard
              key={chdType.slug}
              chdType={chdType}
              isSelected={chdType.slug === selectedSlug}
              index={index}
              onSelect={handleSelect}
            />
          ))}
        </div>

        <div className="mt-6">
          <ChdTypeDetails chdType={selectedType} />
        </div>
      </div>
    </section>
  );
}
