"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

import { BeatLine } from "@/components/navigation/beat-line";
import { buttonStyles } from "@/components/ui/button-styles";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/heart-atlas", label: "3D Heart" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [beatX, setBeatX] = useState<number | null>(null);

  // the heartbeat sits under the current page, or under the link being pointed at
  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;
    const place = () => {
      const centre = (selector: string) => {
        const box = bar.querySelector(selector)?.getBoundingClientRect();
        return box && box.width > 0 ? box.left + box.width / 2 : null;
      };
      // with no menu item to mark, the beat rests under the logo
      setBeatX(
        centre(
          hovered ? `[data-beat="${hovered}"]` : "[data-beat][aria-current]",
        ) ?? centre("img"),
      );
    };
    place();
    const sizes = new ResizeObserver(place);
    sizes.observe(bar);
    return () => sizes.disconnect();
  }, [hovered, pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  return (
    <header ref={barRef} className="room sticky top-0 z-50">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          aria-label="CHD Insight AI home"
          className="mr-auto shrink-0"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/brand/logo-light.webp"
            alt="CHD Insight AI"
            width={720}
            height={267}
            priority
            className="h-[3.25rem] w-auto"
          />
        </Link>
        <nav
          aria-label="Public navigation"
          className="hidden items-center gap-1 lg:flex"
          onMouseLeave={() => setHovered(null)}
        >
          {publicLinks.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                data-beat={item.href}
                onMouseEnter={() => setHovered(item.href)}
                onFocus={() => setHovered(item.href)}
                onBlur={() => setHovered(null)}
                className={`rounded-md px-3.5 py-2 text-base font-semibold transition-colors ${
                  active
                    ? "text-primary-strong"
                    : "text-foreground/85 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/login"
          className={`${buttonStyles.primary} ml-3 max-sm:hidden`}
        >
          Clinical Portal
        </Link>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg text-xl hover:bg-muted lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-public-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
      </div>
      {open ? (
        <nav
          id="mobile-public-navigation"
          aria-label="Mobile public navigation"
          className="absolute inset-x-0 top-full max-h-[calc(100svh-4.5rem)] overflow-y-auto bg-background px-4 pb-6 pt-5 shadow-lg sm:px-6 lg:hidden"
        >
          <div className="flex flex-col">
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={
                  isActive(pathname, item.href) ? "page" : undefined
                }
                className={`rounded-lg px-2 py-3 text-xl font-semibold ${
                  isActive(pathname, item.href) ? "text-primary-strong" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={`${buttonStyles.primary} mt-4`}
            >
              Clinical Portal
            </Link>
          </div>
        </nav>
      ) : null}
      <BeatLine x={beatX} />
    </header>
  );
}
