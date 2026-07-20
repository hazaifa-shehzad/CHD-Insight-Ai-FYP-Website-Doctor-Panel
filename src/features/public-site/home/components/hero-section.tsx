"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { Component, useSyncExternalStore } from "react";
import { FiActivity } from "react-icons/fi";

import { HeroContent } from "@/features/home/components/hero-content";

function CanvasFallback() {
  return (
    <div
      className="flex h-full min-h-[320px] items-center justify-center"
      aria-hidden="true"
    >
      <div className="relative flex size-48 items-center justify-center rounded-full border border-primary/20 bg-primary/[0.08] sm:size-60">
        <div className="absolute inset-5 rounded-full border border-dashed border-primary/25" />
        <FiActivity className="size-20 text-primary sm:size-24" />
      </div>
    </div>
  );
}

const HeroHeartCanvas = dynamic(
  () => import("@/features/home/components/hero-heart-canvas"),
  {
    ssr: false,
    loading: CanvasFallback,
  },
);

interface CanvasErrorBoundaryProps {
  readonly children: ReactNode;
}

interface CanvasErrorBoundaryState {
  readonly hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  CanvasErrorBoundaryProps,
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    return this.state.hasError ? <CanvasFallback /> : this.props.children;
  }
}

function subscribeToCompactViewport(onStoreChange: () => void) {
  const mediaQuery = window.matchMedia(
    "(max-width: 767px), (prefers-reduced-motion: reduce)",
  );
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getCompactViewportSnapshot() {
  return window.matchMedia(
    "(max-width: 767px), (prefers-reduced-motion: reduce)",
  ).matches;
}

export function HeroSection() {
  const useStaticVisual = useSyncExternalStore(
    subscribeToCompactViewport,
    getCompactViewportSnapshot,
    () => true,
  );

  return (
    <section className="relative isolate overflow-hidden border-b border-border/70">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_75%_25%,hsl(var(--primary)/0.12),transparent_34%)]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-primary/[0.35] to-transparent" />

      <div className="mx-auto grid min-h-[calc(100svh-5rem)] w-full max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-20">
        <HeroContent />
        <div className="relative min-h-[320px] lg:min-h-[520px]">
          <div className="absolute inset-6 rounded-[2rem] border border-border/70 bg-card/[0.45] shadow-[0_30px_80px_-45px_hsl(var(--foreground)/0.35)] backdrop-blur-sm" />
          <div className="relative h-full">
            {useStaticVisual ? (
              <CanvasFallback />
            ) : (
              <CanvasErrorBoundary>
                <HeroHeartCanvas />
              </CanvasErrorBoundary>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
