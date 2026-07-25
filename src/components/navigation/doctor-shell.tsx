"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  FiBell,
  FiClock,
  FiFileText,
  FiFolder,
  FiHome,
  FiLogOut,
  FiPlus,
  FiUser,
} from "react-icons/fi";

const navigation = [
  { href: "/doctor/dashboard", label: "Dashboard", icon: FiHome },
  { href: "/doctor/cases", label: "Cases", icon: FiFolder },
  { href: "/doctor/history", label: "History", icon: FiClock },
  { href: "/doctor/reports", label: "Reports", icon: FiFileText },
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
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Icon aria-hidden="true" className="size-5 shrink-0" />
      <span>{label}</span>
    </Link>
  );
}

export function DoctorShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="hidden border-r border-border bg-card lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <Link
          href="/doctor/dashboard"
          className="flex h-20 items-center gap-3 border-b border-border px-6"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-xs font-bold text-primary-foreground">
            CHD
          </span>
          <span>
            <span className="block font-semibold tracking-tight">
              Insight AI
            </span>
            <span className="block text-xs text-muted-foreground">
              Doctor workspace
            </span>
          </span>
        </Link>
        <nav
          aria-label="Doctor workspace"
          className="flex-1 space-y-1 overflow-y-auto p-4"
        >
          {navigation.map((item) => (
            <NavigationLink key={item.href} {...item} pathname={pathname} />
          ))}
        </nav>
        <div className="space-y-2 border-t border-border p-4">
          <Link
            href="/doctor/cases/new"
            className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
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

      <div className="min-w-0">
        <header className="sticky top-0 z-40 border-b border-border bg-card/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/doctor/dashboard"
              className="font-semibold tracking-tight"
            >
              CHD Insight AI
            </Link>
            <Link
              href="/doctor/cases/new"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground"
            >
              <FiPlus aria-hidden="true" /> New case
            </Link>
          </div>
          <nav
            aria-label="Doctor workspace"
            className="mt-3 flex w-[calc(100vw-2rem)] min-w-0 max-w-full gap-2 overflow-x-auto pb-1 [contain:paint]"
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
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <div className="mx-auto min-w-0 w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
    </div>
  );
}
