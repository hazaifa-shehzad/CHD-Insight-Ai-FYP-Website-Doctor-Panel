import Link from "next/link";
import { FiAlertTriangle, FiCheck } from "react-icons/fi";
import type { AnalysisReadinessItem } from "@/features/analyses/types/analysis.types";

interface ReadinessChecklistProps {
  items: AnalysisReadinessItem[];
}

/** Finished checks take one short line. Unfinished ones say what to do. */
export function ReadinessChecklist({ items }: ReadinessChecklistProps) {
  return (
    <ul className="space-y-3" aria-label="Analysis readiness checks">
      {items.map((item) => {
        const isDone = item.status === "COMPLETE";
        const Icon = isDone ? FiCheck : FiAlertTriangle;

        return (
          <li key={item.id} className="flex items-start gap-3">
            <span
              className={`grid size-7 shrink-0 place-items-center rounded-full ${
                isDone
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-amber-50 text-amber-900"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 leading-7">
              <p className="font-semibold text-foreground">
                {item.label}:
                <span className="font-normal text-muted-foreground">
                  {isDone ? " complete" : " needs attention"}
                </span>
              </p>
              {!isDone ? (
                <p className="text-[0.9375rem] leading-6 text-muted-foreground">
                  {item.description}{" "}
                  {item.actionHref && item.actionLabel ? (
                    <Link
                      href={item.actionHref}
                      className="font-semibold text-primary-strong underline underline-offset-4"
                    >
                      {item.actionLabel}
                    </Link>
                  ) : null}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
