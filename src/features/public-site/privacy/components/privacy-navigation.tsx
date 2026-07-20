"use client";

import { useEffect, useState } from "react";
import { FiArrowUp, FiList } from "react-icons/fi";

import { privacyNavigation } from "@/features/privacy/content";

export function PrivacyNavigation() {
  const [activeId, setActiveId] = useState(privacyNavigation[0]?.id ?? "");

  useEffect(() => {
    const sections = privacyNavigation
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => Boolean(section));

    if (!sections.length) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0];

        if (visibleEntry) {
          setActiveId(visibleEntry.target.id);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: [0.05, 0.25, 0.5],
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Privacy notice sections" className="lg:sticky lg:top-24">
      <div className="border border-border bg-card p-4 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <FiList aria-hidden="true" className="text-primary" />
          On this page
        </h2>
        <ol className="mt-4 space-y-1">
          {privacyNavigation.map((item, index) => {
            const isActive = activeId === item.id;

            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`flex min-h-10 items-center gap-3 px-3 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive
                      ? "bg-primary/10 font-semibold text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <span className="text-xs tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            );
          })}
        </ol>
        <a
          href="#privacy-top"
          className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 border border-border bg-background px-3 py-2 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <FiArrowUp aria-hidden="true" />
          Back to top
        </a>
      </div>
    </nav>
  );
}
