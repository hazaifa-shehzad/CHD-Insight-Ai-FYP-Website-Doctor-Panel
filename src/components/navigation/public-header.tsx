"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

export function PublicHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const links = publicLinks.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      onClick={() => setOpen(false)}
      aria-current={isActive(pathname, item.href) ? "page" : undefined}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
        isActive(pathname, item.href)
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      {item.label}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="CHD Insight AI home"
          className="mr-auto flex h-20 w-40 shrink-0 items-center overflow-hidden"
          onClick={() => setOpen(false)}
        >
          <Image
            src="/logo.png"
            alt="CHD Insight AI"
            width={160}
            height={107}
            className="h-auto w-40 max-w-none"
          />
        </Link>
        <nav aria-label="Public navigation" className="hidden items-center gap-1 lg:flex">{links}</nav>
        <Link href="/login" className="hidden min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 sm:inline-flex">
          Clinical Portal
        </Link>
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg border border-border lg:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="mobile-public-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
      </div>
      {open ? (
        <nav id="mobile-public-navigation" aria-label="Mobile public navigation" className="border-t border-border bg-background px-4 py-3 lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links}
            <Link href="/login" onClick={() => setOpen(false)} className="mt-2 rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground">
              Clinical Portal
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
