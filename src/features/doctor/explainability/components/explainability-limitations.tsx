import { HiOutlineExclamationTriangle } from "react-icons/hi2";

interface ExplainabilityLimitationsProps {
  limitations: string[];
}

export function ExplainabilityLimitations({
  limitations,
}: ExplainabilityLimitationsProps) {
  return (
    <aside
      aria-labelledby="explainability-limitations-title"
      className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-5"
    >
      <div className="flex items-start gap-3">
        <HiOutlineExclamationTriangle
          aria-hidden="true"
          className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-300"
        />
        <div>
          <h2
            id="explainability-limitations-title"
            className="font-semibold text-amber-950 dark:text-amber-100"
          >
            Interpretation limitations
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900/85 dark:text-amber-100/85">
            {limitations.map((limitation) => (
              <li key={limitation} className="flex gap-2">
                <span aria-hidden="true">•</span>
                <span>{limitation}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  );
}
