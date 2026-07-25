import Link from "next/link";

const recordTabs = [
  { label: "Overview", href: "" },
  { label: "Clinical Data", href: "/clinical-data" },
  { label: "Ultrasounds", href: "/uploads" },
  { label: "Documents", href: "/uploads?tab=documents" },
  { label: "Analyses", href: "/analysis" },
  { label: "Results", href: "/result" },
  { label: "Explainability", href: "/analysis" },
  { label: "Generated Reports", href: "/reports" },
  { label: "Feedback", href: "/feedback" },
] as const;

export function CaseRecordNavigation({ caseId }: { caseId: string }) {
  const base = `/doctor/cases/${encodeURIComponent(caseId)}`;
  return (
    <nav
      aria-label="Case record sections"
      className="overflow-x-auto rounded-xl border border-border bg-card p-2 shadow-sm"
    >
      <div className="flex min-w-max gap-1">
        {recordTabs.map((tab) => (
          <Link
            key={tab.label}
            href={
              tab.href === "/reports"
                ? `/doctor/reports?search=${encodeURIComponent(caseId)}`
                : `${base}${tab.href}`
            }
            className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
