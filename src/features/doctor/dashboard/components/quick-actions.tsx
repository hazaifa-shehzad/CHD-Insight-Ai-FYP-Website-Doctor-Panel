import { FiBarChart2, FiFileText, FiPlus } from "react-icons/fi";

interface QuickActionsProps {
  onCreateCase: () => void;
  onViewCases: () => void;
  onViewReports: () => void;
}

export function QuickActions({
  onCreateCase,
  onViewCases,
  onViewReports,
}: QuickActionsProps) {
  const actions = [
    { label: "Create new case", icon: FiPlus, onClick: onCreateCase },
    { label: "Review cases", icon: FiFileText, onClick: onViewCases },
    { label: "View reports", icon: FiBarChart2, onClick: onViewReports },
  ];

  return (
    <section
      className="rounded-xl border border-border bg-card p-5"
      aria-labelledby="quick-actions-heading"
    >
      <h2 id="quick-actions-heading" className="text-lg font-semibold">
        Quick actions
      </h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {actions.map(({ label, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="flex min-h-12 items-center gap-3 rounded-lg bg-muted px-4 text-left text-[0.9375rem] font-semibold transition-colors hover:bg-accent"
          >
            <Icon aria-hidden="true" className="size-5 text-primary" />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}
