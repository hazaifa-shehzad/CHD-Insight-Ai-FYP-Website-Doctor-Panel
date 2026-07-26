"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import {
  FiChevronDown,
  FiLogOut,
  FiMoon,
  FiSun,
  FiUser,
} from "react-icons/fi";

import { useLogout } from "@/auth/hooks/use-logout";
import { MobileNotificationDrawer } from "@/features/notifications/components/mobile-notification-drawer";
import { NotificationDropdown } from "@/features/notifications/components/notification-dropdown";
import { useDoctorProfile } from "@/features/doctor/profile/hooks/use-doctor-profile";

interface PageContext {
  title: string;
  parent?: { label: string; href: string };
}

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

function getPageContext(pathname: string): PageContext {
  if (pathname === "/doctor/dashboard") return { title: "Dashboard" };
  if (pathname === "/doctor/cases/new") {
    return {
      title: "Create New Case",
      parent: { label: "Cases", href: "/doctor/cases" },
    };
  }
  if (pathname.startsWith("/doctor/cases/")) {
    const section = pathname.split("/")[4];
    const labels: Record<string, string> = {
      edit: "Case Information",
      "clinical-data": "Clinical Data",
      uploads: "Case Uploads",
      images: "Ultrasounds",
      review: "Case Review",
      analysis: "Analyses",
      result: "Result",
      explainability: "Explainability",
      reports: "Generated Reports",
      feedback: "Feedback",
    };
    return {
      title: labels[section] ?? "Case Details",
      parent: { label: "Cases", href: "/doctor/cases" },
    };
  }
  if (pathname === "/doctor/cases") return { title: "Cases" };
  if (pathname.startsWith("/doctor/analyses/")) {
    return {
      title: pathname.endsWith("/processing")
        ? "Analysis Status"
        : pathname.endsWith("/explainability")
          ? "Explainability"
          : "Analysis Result",
      parent: { label: "History", href: "/doctor/history" },
    };
  }
  if (pathname.startsWith("/doctor/reports/")) {
    return {
      title: "Report Details",
      parent: { label: "Reports", href: "/doctor/reports" },
    };
  }

  const routeTitles: Record<string, string> = {
    "/doctor/history": "History",
    "/doctor/reports": "Reports",
    "/doctor/notifications": "Notifications",
    "/doctor/profile": "Profile",
  };
  return { title: routeTitles[pathname] ?? "Doctor Portal" };
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const dark = hydrated && resolvedTheme === "dark";

  return (
    <button
      aria-label={dark ? "Use light theme" : "Use dark theme"}
      className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      disabled={!hydrated}
      onClick={() => setTheme(dark ? "light" : "dark")}
      type="button"
    >
      <motion.span
        animate={{ rotate: dark ? 0 : 180 }}
        className="inline-flex"
        transition={{ duration: 0.2 }}
      >
        {dark ? (
          <FiSun aria-hidden="true" className="size-5" />
        ) : (
          <FiMoon aria-hidden="true" className="size-5" />
        )}
      </motion.span>
    </button>
  );
}

function DoctorProfileMenu() {
  const profileQuery = useDoctorProfile();
  const logout = useLogout();
  const profile = profileQuery.data?.profile;
  const displayName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : "Doctor";
  const initials = profile
    ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase()
    : "DR";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="Open doctor profile menu"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-1.5 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-2.5"
          type="button"
        >
          <span className="grid size-7 place-items-center rounded-md bg-primary/10 text-xs font-bold text-primary">
            {initials}
          </span>
          <span className="hidden max-w-36 truncate xl:block">
            {displayName}
          </span>
          <FiChevronDown
            aria-hidden="true"
            className="hidden size-4 text-muted-foreground sm:block"
          />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content asChild align="end" sideOffset={8}>
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="z-50 w-56 rounded-xl border border-border bg-card p-1.5 shadow-xl outline-none"
            initial={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
          >
            <div className="border-b border-border px-3 py-2">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {profile?.email ?? "Authenticated doctor"}
              </p>
            </div>
            <DropdownMenu.Item asChild>
              <Link
                className="mt-1 flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium outline-none hover:bg-muted focus:bg-muted"
                href="/doctor/profile"
              >
                <FiUser aria-hidden="true" />
                Profile
              </Link>
            </DropdownMenu.Item>
            <DropdownMenu.Item
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium text-destructive outline-none hover:bg-destructive/10 focus:bg-destructive/10 data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
              disabled={logout.isPending}
              onSelect={() => logout.mutate()}
            >
              <FiLogOut aria-hidden="true" />
              {logout.isPending ? "Signing out…" : "Logout"}
            </DropdownMenu.Item>
          </motion.div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function DoctorTopBar() {
  const pathname = usePathname();
  const page = getPageContext(pathname);

  return (
    <div className="flex min-h-16 min-w-0 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      <div className="min-w-0">
        {page.parent ? (
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"
          >
            <Link className="hover:text-foreground" href={page.parent.href}>
              {page.parent.label}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{page.title}</span>
          </nav>
        ) : null}
        <p className="truncate text-base font-semibold tracking-tight sm:text-lg">
          {page.title}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <ThemeToggle />
        <NotificationDropdown />
        <MobileNotificationDrawer />
        <DoctorProfileMenu />
      </div>
    </div>
  );
}
