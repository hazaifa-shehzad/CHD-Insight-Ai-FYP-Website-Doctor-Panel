"use client";

import { useEffect, useState } from "react";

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
    <nav
      aria-label="Privacy notice sections"
      className="lg:sticky lg:top-28 lg:self-start"
    >
      <h2 className="text-xl font-semibold tracking-[-0.01em]">On this page</h2>
      <ol className="-mx-3 mt-3">
        {privacyNavigation.map((item) => {
          const isActive = activeId === item.id;

          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-3 py-2 transition-colors hover:bg-muted ${
                  isActive ? "font-semibold text-primary-strong" : ""
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
