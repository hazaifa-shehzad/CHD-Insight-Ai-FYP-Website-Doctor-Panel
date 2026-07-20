import Link from "next/link";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronRight,
  FiCircle,
} from "react-icons/fi";
import type { AnalysisReadinessItem } from "@/features/analyses/types/analysis.types";

interface ReadinessChecklistProps {
  items: AnalysisReadinessItem[];
}

const itemMeta = {
  COMPLETE: {
    icon: FiCheckCircle,
    className:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    label: "Complete",
  },
  INCOMPLETE: {
    icon: FiCircle,
    className: "bg-muted text-muted-foreground",
    label: "Incomplete",
  },
  WARNING: {
    icon: FiAlertTriangle,
    className: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    label: "Attention",
  },
} as const;

export function ReadinessChecklist({ items }: ReadinessChecklistProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm leading-6 text-muted-foreground">
        No readiness checks were returned for this case.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border" aria-label="Analysis readiness checks">
      {items.map((item) => {
        const meta = itemMeta[item.status];
        const ItemIcon = meta.icon;

        return (
          <li key={item.id} className="py-4 first:pt-0 last:pb-0">
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${meta.className}`}
                title={meta.label}
              >
                <ItemIcon className="size-4" aria-hidden="true" />
                <span className="sr-only">{meta.label}</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{item.label}</p>
                <p className="mt-1 text-sm leading-5 text-muted-foreground">
                  {item.description}
                </p>
                {item.actionHref && item.actionLabel ? (
                  <Link
                    href={item.actionHref}
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary outline-none transition-colors hover:text-primary/80 focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    {item.actionLabel}
                    <FiChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
