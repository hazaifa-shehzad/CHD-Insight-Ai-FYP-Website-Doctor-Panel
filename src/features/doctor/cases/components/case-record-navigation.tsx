"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface RecordTab {
  label: string;
  href: string;
  activePath: string;
  tab?: "documents";
}

export function CaseRecordNavigation({ caseId }: { caseId: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const base = `/doctor/cases/${encodeURIComponent(caseId)}`;
  const tabs: RecordTab[] = [
    { label: "Overview", href: base, activePath: base },
    {
      label: "Clinical Data",
      href: `${base}/clinical-data`,
      activePath: `${base}/clinical-data`,
    },
    {
      label: "Ultrasounds",
      href: `${base}/uploads`,
      activePath: `${base}/uploads`,
    },
    {
      label: "Documents",
      href: `${base}/uploads?tab=documents`,
      activePath: `${base}/uploads`,
      tab: "documents",
    },
    {
      label: "Analyses",
      href: `${base}/analysis`,
      activePath: `${base}/analysis`,
    },
    {
      label: "Results",
      href: `${base}/result`,
      activePath: `${base}/result`,
    },
    {
      label: "Explainability",
      href: `${base}/explainability`,
      activePath: `${base}/explainability`,
    },
    {
      label: "Generated Reports",
      href: `${base}/reports`,
      activePath: `${base}/reports`,
    },
    {
      label: "Feedback",
      href: `${base}/feedback`,
      activePath: `${base}/feedback`,
    },
  ];
  const selectedTab = tabs.find((tab) => {
    if (tab.activePath === base) return pathname === base;
    if (pathname !== tab.activePath) return false;
    return tab.tab
      ? searchParams.get("tab") === tab.tab
      : searchParams.get("tab") !== "documents";
  });

  return (
    <nav
      aria-label="Case record sections"
      className="mb-6 min-w-0 max-w-full rounded-xl border border-border bg-card p-2 shadow-sm"
    >
      <label className="sr-only" htmlFor="case-record-section">
        Case record section
      </label>
      <select
        className="h-11 w-full min-w-0 rounded-lg border border-border bg-background px-3 text-sm font-semibold text-foreground md:hidden"
        id="case-record-section"
        onChange={(event) => router.push(event.target.value)}
        value={selectedTab?.href ?? base}
      >
        {tabs.map((tab) => (
          <option key={tab.label} value={tab.href}>
            {tab.label}
          </option>
        ))}
      </select>
      <div className="hidden min-w-0 flex-wrap gap-1 md:flex">
        {tabs.map((tab) => {
          const active = selectedTab?.label === tab.label;
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold transition ${
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              href={tab.href}
              key={tab.label}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
