import Image from "next/image";

import { HeroContent } from "@/features/home/components/hero-content";

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden border-b border-border/70">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_75%_25%,hsl(var(--primary)/0.12),transparent_34%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-primary/[0.35] to-transparent" />

      <div className="mx-auto grid w-full max-w-7xl items-start gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-12">
        <HeroContent />
        <div className="relative mx-auto aspect-square w-full max-w-lg lg:max-w-none">
          <Image
            src="/hero-heart.png"
            alt="Anatomical illustration of a human heart with visible arteries and veins"
            fill
            priority
            sizes="(max-width: 1024px) min(90vw, 512px), 42vw"
            className="object-contain"
          />
        </div>
      </div>
    </section>
  );
}
