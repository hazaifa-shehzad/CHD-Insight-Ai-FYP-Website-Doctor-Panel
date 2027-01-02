"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import {
  FiBell,
  FiClock,
  FiFileText,
  FiFolder,
  FiHeart,
  FiHome,
  FiLogOut,
  FiPlus,
  FiUser,
} from "react-icons/fi";

import { DoctorTopBar } from "./doctor-top-bar";

const navigation = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: FiHome },
  { href: "/doctor/cases", label: "Cases", icon: FiFolder },
  { href: "/doctor/history", label: "History", icon: FiClock },
  { href: "/doctor/reports", label: "Reports", icon: FiFileText },
  { href: "/doctor/heart-atlas", label: "3D Heart", icon: FiHeart },
  { href: "/doctor/notifications", label: "Notifications", icon: FiBell },
  { href: "/doctor/profile", label: "Profile", icon: FiUser },
] as const;

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/doctor/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({
  href,
  label,
  icon: Icon,
  pathname,
}: (typeof navigation)[number] & { pathname: string }) {
  const active = isActivePath(pathname, href);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.9375rem] font-medium transition-colors ${
        active
          ? "bg-accent font-semibold text-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Icon
        aria-hidden="true"
        className={`size-5 shrink-0 ${active ? "text-beat" : ""}`}
      />
      <span>{label}</span>
    </Link>
  );
}

export function DoctorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  const contentRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  // on wide screens the content scrolls in its own column, not in the window
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    contentRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });

    // on a phone the menu is a row: bring the current page into view
    const menu = menuRef.current;
    const current = menu?.querySelector<HTMLElement>("[aria-current='page']");
    if (menu && current) {
      menu.scrollTo({
        left: current.offsetLeft - (menu.clientWidth - current.offsetWidth) / 2,
      });
    }
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-background text-foreground lg:grid lg:h-dvh lg:grid-cols-[260px_minmax(0,1fr)] lg:overflow-hidden">
      <aside className="room beat-paper hidden min-h-dvh lg:flex lg:h-dvh lg:flex-col">
        <Link
          href="/doctor/dashboard"
          aria-label="CHD Insight AI doctor workspace"
          className="flex h-20 items-center px-6"
        >
          <Image
            src="/brand/logo-light.webp"
            alt="CHD Insight AI"
            width={720}
            height={267}
            priority
            className="h-14 w-auto"
          />
        </Link>
        <nav
          aria-label="Doctor workspace"
          className="flex-1 space-y-1 overflow-y-auto px-4 py-2"
        >
          {navigation.map((item) => (
            <NavigationLink key={item.href} {...item} pathname={pathname} />
          ))}
        </nav>
        <div className="space-y-2 p-4">
          <Link
            href="/doctor/cases/new"
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            <FiPlus aria-hidden="true" /> New case
          </Link>
          <Link
            href="/"
            className="flex min-h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <FiLogOut aria-hidden="true" /> Public site
          </Link>
        </div>
      </aside>

      <div
        ref={contentRef}
        // relative: hidden labels inside must scroll with it, not stretch the window
        className="relative min-w-0 lg:h-dvh lg:overflow-y-auto"
      >
        <header className="sticky top-0 z-40 border-b border-border bg-card">
          <DoctorTopBar />
          <nav
            ref={menuRef}
            aria-label="Doctor workspace"
            className="relative flex min-w-0 max-w-full gap-2 overflow-x-auto px-4 pb-3 [contain:paint] lg:hidden"
          >
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={
                  isActivePath(pathname, item.href) ? "page" : undefined
                }
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${
                  isActivePath(pathname, item.href)
                    ? "bg-accent font-semibold text-foreground"
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto min-w-0 w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
